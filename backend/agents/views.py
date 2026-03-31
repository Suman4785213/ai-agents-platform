from rest_framework.decorators import api_view
from rest_framework.response import Response
from users.auth import token_required, developer_required
from utils.mongo import agents_collection, reviews_collection
import math


# ─────────────────────────────────────────
#  Helper: clean a mongo doc for JSON
# ─────────────────────────────────────────
def _clean(doc):
    """Remove MongoDB _id and ensure serialisable types."""
    doc.pop('_id', None)
    doc.setdefault('features', [])
    doc.setdefault('pricing', 'Free')
    doc.setdefault('rating', 0)
    doc.setdefault('category', 'General')
    doc.setdefault('api_url', '')
    doc.setdefault('developer', 'Unknown')
    return doc


# ─────────────────────────────────────────
#  GET /api/agents/
#  Optional: ?sort=top_rated|latest  &page=1&limit=12
# ─────────────────────────────────────────
@api_view(['GET'])
@token_required
def get_agents(request):
    sort_by = request.GET.get('sort', '')
    page = int(request.GET.get('page', 1))
    limit = int(request.GET.get('limit', 20))
    skip = (page - 1) * limit

    sort_key = [('rating', -1)] if sort_by == 'top_rated' else [('_id', -1)]

    total = agents_collection.count_documents({})
    cursor = agents_collection.find({}, {'_id': 0}).sort(sort_key).skip(skip).limit(limit)
    data = [_clean(doc) for doc in cursor]

    return Response({
        "agents": data,
        "total": total,
        "page": page,
        "pages": math.ceil(total / limit) if limit else 1,
    })


# ─────────────────────────────────────────
#  GET /api/agents/search/?q=...
#  Extended: searches name + category + description
# ─────────────────────────────────────────
@api_view(['GET'])
@token_required
def search_agents(request):
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({"error": "Search query is required"}, status=400)

    regex = {"$regex": query, "$options": "i"}
    filter_q = {
        "$or": [
            {"name": regex},
            {"category": regex},
            {"description": regex},
        ]
    }

    data = [_clean(doc) for doc in agents_collection.find(filter_q, {'_id': 0})]
    return Response(data)


# ─────────────────────────────────────────
#  GET /api/agents/compare/?names=ChatGPT,Gemini,Claude
# ─────────────────────────────────────────
@api_view(['GET'])
@token_required
def compare_agents(request):
    names_param = request.GET.get('names', '')
    names = [n.strip() for n in names_param.split(',') if n.strip()]

    if not names:
        return Response({"error": "Provide agent names (comma-separated)"}, status=400)
    if len(names) > 5:
        return Response({"error": "Compare at most 5 agents"}, status=400)

    results = []
    not_found = []
    for name in names:
        doc = agents_collection.find_one(
            {"name": {"$regex": f"^{name}$", "$options": "i"}},
            {'_id': 0}
        )
        if doc:
            results.append(_clean(doc))
        else:
            not_found.append(name)

    return Response({"agents": results, "not_found": not_found})


# ─────────────────────────────────────────
#  GET /api/agents/<name>/
# ─────────────────────────────────────────
@api_view(['GET'])
@token_required
def get_agent_detail(request, name):
    doc = agents_collection.find_one(
        {"name": {"$regex": f"^{name}$", "$options": "i"}},
        {'_id': 0}
    )
    if not doc:
        return Response({"error": "Agent not found"}, status=404)

    agent = _clean(doc)

    # Attach reviews summary
    agent_reviews = list(reviews_collection.find(
        {"agent_name": {"$regex": f"^{name}$", "$options": "i"}},
        {'_id': 0}
    ))
    agent['reviews'] = agent_reviews
    if agent_reviews:
        avg = sum(r.get('rating', 0) for r in agent_reviews) / len(agent_reviews)
        agent['rating'] = round(avg, 1)

    return Response(agent)


# ─────────────────────────────────────────
#  POST /api/agents/add/    (developer only)
# ─────────────────────────────────────────
@api_view(['POST'])
@developer_required
def add_agent(request):
    data = request.data

    required = ['name', 'description', 'category']
    for field in required:
        if not data.get(field):
            return Response({"error": f"'{field}' is required"}, status=400)

    # Prevent duplicates (case-insensitive)
    existing = agents_collection.find_one(
        {"name": {"$regex": f"^{data['name']}$", "$options": "i"}}
    )
    if existing:
        return Response({"error": "Agent with this name already exists"}, status=409)

    # Handle features as list
    features = data.get('features', [])
    if isinstance(features, str):
        features = [f.strip() for f in features.split(',') if f.strip()]

    agent_doc = {
        "name": data['name'].strip(),
        "description": data['description'].strip(),
        "category": data.get('category', 'General').strip(),
        "rating": float(data.get('rating', 0)),
        "api_url": data.get('api_url', '').strip(),
        "developer": request.user_payload.get('username', 'Unknown'),
        "features": features,
        "pricing": data.get('pricing', 'Free'),
    }

    agents_collection.insert_one(agent_doc)
    agent_doc.pop('_id', None)
    return Response({"message": "Agent added successfully", "agent": agent_doc}, status=201)


# ─────────────────────────────────────────
#  PUT /api/agents/<name>/update/   (developer – own agents)
# ─────────────────────────────────────────
@api_view(['PUT'])
@developer_required
def update_agent(request, name):
    developer = request.user_payload.get('username')
    doc = agents_collection.find_one(
        {"name": {"$regex": f"^{name}$", "$options": "i"}}
    )
    if not doc:
        return Response({"error": "Agent not found"}, status=404)
    if doc.get('developer') != developer:
        return Response({"error": "You can only update your own agents"}, status=403)

    data = request.data
    features = data.get('features', doc.get('features', []))
    if isinstance(features, str):
        features = [f.strip() for f in features.split(',') if f.strip()]

    update_fields = {
        "description": data.get('description', doc.get('description')),
        "category": data.get('category', doc.get('category')),
        "api_url": data.get('api_url', doc.get('api_url')),
        "pricing": data.get('pricing', doc.get('pricing')),
        "features": features,
    }
    agents_collection.update_one({"_id": doc['_id']}, {"$set": update_fields})
    return Response({"message": "Agent updated"})


# ─────────────────────────────────────────
#  DELETE /api/agents/<name>/delete/   (developer – own agents)
# ─────────────────────────────────────────
@api_view(['DELETE'])
@developer_required
def delete_agent(request, name):
    developer = request.user_payload.get('username')
    doc = agents_collection.find_one(
        {"name": {"$regex": f"^{name}$", "$options": "i"}}
    )
    if not doc:
        return Response({"error": "Agent not found"}, status=404)
    if doc.get('developer') != developer:
        return Response({"error": "You can only delete your own agents"}, status=403)

    agents_collection.delete_one({"_id": doc['_id']})
    return Response({"message": "Agent deleted"})


# ─────────────────────────────────────────
#  POST /api/agents/<name>/review/
# ─────────────────────────────────────────
@api_view(['POST'])
@token_required
def add_review(request, name):
    doc = agents_collection.find_one(
        {"name": {"$regex": f"^{name}$", "$options": "i"}}
    )
    if not doc:
        return Response({"error": "Agent not found"}, status=404)

    data = request.data
    rating = data.get('rating')
    comment = data.get('comment', '').strip()

    if rating is None:
        return Response({"error": "'rating' is required"}, status=400)

    try:
        rating = float(rating)
        if not (0 <= rating <= 5):
            raise ValueError
    except ValueError:
        return Response({"error": "Rating must be between 0 and 5"}, status=400)

    review = {
        "agent_name": doc['name'],
        "username": request.user_payload.get('username', 'Anonymous'),
        "rating": rating,
        "comment": comment,
    }
    reviews_collection.insert_one(review)
    review.pop('_id', None)
    return Response({"message": "Review added", "review": review}, status=201)