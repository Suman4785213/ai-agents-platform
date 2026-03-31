from django.urls import path
from .views import (
    get_agents,
    add_agent,
    search_agents,
    compare_agents,
    get_agent_detail,
    update_agent,
    delete_agent,
    add_review,
)

urlpatterns = [
    # Existing (preserved)
    path('agents/', get_agents),
    path('agents/search/', search_agents),

    # New endpoints
    path('agents/compare/', compare_agents),         # GET ?names=ChatGPT,Gemini
    path('agents/add/', add_agent),                  # POST – developer only
    path('agents/<str:name>/', get_agent_detail),    # GET single agent
    path('agents/<str:name>/update/', update_agent), # PUT – developer only
    path('agents/<str:name>/delete/', delete_agent), # DELETE – developer only
    path('agents/<str:name>/review/', add_review),   # POST – any user
]