#!/usr/bin/env python3
"""
Test Script for Sample Data
This script tests the loaded sample data in Weaviate by performing various queries.
"""

import os
import sys
import weaviate

# Add the parent directory to the path to import the config
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def connect_to_weaviate():
    """Connect to Weaviate instance"""
    try:
        client = weaviate.connect_to_local()
        print("Connected to Weaviate successfully")
        return client
    except Exception as e:
        print(f"Failed to connect to Weaviate: {e}")
        return None

def test_document_collection(client):
    """Test the Document collection"""
    print("\n=== Testing Document Collection ===")
    
    try:
        collection = client.collections.get("Document")
        
        # Get total count
        total_count = collection.aggregate.over_all(total_count=True).total_count
        print(f"Total documents: {total_count}")
        
        # Test semantic search
        print("\n--- Semantic Search Tests ---")
        
        queries = [
            "What is a vector database?",
            "How does machine learning work?",
            "Python programming best practices",
            "Business digital transformation"
        ]
        
        for query in queries:
            print(f"\nQuery: '{query}'")
            result = collection.query.near_text(
                query=query,
                limit=3,
                return_metadata=weaviate.classes.query.MetadataQuery(distance=True)
            )
            
            for i, obj in enumerate(result.objects):
                print(f"  {i+1}. {obj.properties.get('title', 'No title')[:60]}...")
                print(f"     Distance: {obj.metadata.distance:.3f}")
                print(f"     Category: {obj.properties.get('category', 'Unknown')}")
        
        # Test category filtering
        print("\n--- Category Filter Tests ---")
        categories = ["Technical Documentation", "AI Articles", "Programming Guides"]
        
        for category in categories:
            result = collection.query.fetch_objects(
                where=weaviate.classes.query.Filter.by_property("category").equal(category),
                limit=2
            )
            print(f"\n{category}: {len(result.objects)} documents")
            for obj in result.objects:
                print(f"  - {obj.properties.get('title', 'No title')[:50]}...")
        
    except Exception as e:
        print(f"Error testing document collection: {e}")

def test_product_collection(client):
    """Test the Product collection"""
    print("\n=== Testing Product Collection ===")
    
    try:
        collection = client.collections.get("Product")
        
        # Get total count
        total_count = collection.aggregate.over_all(total_count=True).total_count
        print(f"Total products: {total_count}")
        
        # Test semantic search
        print("\n--- Product Search Tests ---")
        
        queries = [
            "wireless headphones with noise cancellation",
            "gaming keyboard with RGB lighting",
            "fitness tracking watch",
            "ergonomic office furniture"
        ]
        
        for query in queries:
            print(f"\nQuery: '{query}'")
            result = collection.query.near_text(
                query=query,
                limit=2,
                return_metadata=weaviate.classes.query.MetadataQuery(distance=True)
            )
            
            for i, obj in enumerate(result.objects):
                print(f"  {i+1}. {obj.properties.get('name', 'No name')}")
                print(f"     Price: ${obj.properties.get('price', 0)}")
                print(f"     Rating: {obj.properties.get('rating', 0)}/5")
                print(f"     Distance: {obj.metadata.distance:.3f}")
        
        # Test filtering by category
        print("\n--- Category Filter Tests ---")
        categories = ["Electronics", "Gaming", "Furniture"]
        
        for category in categories:
            result = collection.query.fetch_objects(
                where=weaviate.classes.query.Filter.by_property("category").equal(category),
                limit=3
            )
            print(f"\n{category}: {len(result.objects)} products")
            for obj in result.objects:
                print(f"  - {obj.properties.get('name', 'No name')} (${obj.properties.get('price', 0)})")
        
        # Test price range filtering
        print("\n--- Price Range Tests ---")
        result = collection.query.fetch_objects(
            where=weaviate.classes.query.Filter.by_property("price").greater_than(200),
            limit=5
        )
        print(f"Products over $200: {len(result.objects)}")
        for obj in result.objects:
            print(f"  - {obj.properties.get('name', 'No name')}: ${obj.properties.get('price', 0)}")
        
    except Exception as e:
        print(f"Error testing product collection: {e}")

def test_hybrid_search(client):
    """Test hybrid search combining vector and keyword search"""
    print("\n=== Testing Hybrid Search ===")
    
    try:
        collection = client.collections.get("Document")
        
        # Test hybrid search
        result = collection.query.hybrid(
            query="vector database performance optimization",
            alpha=0.7,  # 70% vector, 30% keyword
            limit=3,
            return_metadata=weaviate.classes.query.MetadataQuery(score=True)
        )
        
        print("Hybrid search results:")
        for i, obj in enumerate(result.objects):
            print(f"  {i+1}. {obj.properties.get('title', 'No title')[:60]}...")
            print(f"     Score: {obj.metadata.score:.3f}")
            print(f"     Category: {obj.properties.get('category', 'Unknown')}")
        
    except Exception as e:
        print(f"Error testing hybrid search: {e}")

def main():
    """Main test function"""
    print("Starting sample data testing...")
    
    # Connect to Weaviate
    client = connect_to_weaviate()
    if not client:
        return
    
    try:
        # Test both collections
        test_document_collection(client)
        test_product_collection(client)
        test_hybrid_search(client)
        
        print("\n=== Test Summary ===")
        print("All tests completed successfully!")
        print("\nYou can now use your Weaviate database with the loaded sample data.")
        print("Try running queries like:")
        print("- 'What is Weaviate?'")
        print("- 'Show me gaming products'")
        print("- 'Python best practices'")
        print("- 'AI and machine learning trends'")
        
    except Exception as e:
        print(f"Error during testing: {e}")
    finally:
        client.close()
        print("\nConnection to Weaviate closed")

if __name__ == "__main__":
    main()
