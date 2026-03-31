from pymongo import MongoClient

client = MongoClient("mongodb+srv://testuser:test1234@cluster0.3hp0pht.mongodb.net/")

db = client["ai_db"]

# collections
agents_collection = db["agents"]
users_collection = db["users"]
reviews_collection = db["reviews"]
categories_collection = db["categories"]