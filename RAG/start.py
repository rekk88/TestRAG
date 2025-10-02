#!/usr/bin/env python3
"""
RAG System Starter Script
This script initializes the RAG system with Cursor API key and configuration.
"""

import os
import sys
import json
import weaviate

# Add the parent directory to the path to import the config
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import the config file (Node.js style config converted to Python)
def load_config():
    """Load configuration from the Node.js config file"""
    config_path = os.path.join(os.path.dirname(__file__), 'config.js')
    
    # Read the config file
    with open(config_path, 'r') as f:
        config_content = f.read()
    
    # Extract the Cursor API key from the config
    # This is a simple extraction - in production, use proper JS parsing
    import re
    api_key_match = re.search(r"apiKey:\s*['\"]([^'\"]+)['\"]", config_content)
    
    if api_key_match:
        api_key = api_key_match.group(1)
        print("Cursor API Key loaded successfully")
        return api_key
    else:
        print("Failed to extract API key from config")
        return None

# Import the API key as the first thing
CURSOR_API_KEY = load_config()

if CURSOR_API_KEY:
    # Set the API key as an environment variable for Cursor
    os.environ['CURSOR_API_KEY'] = CURSOR_API_KEY
    print(f"API Key set in environment: {CURSOR_API_KEY[:20]}...")
else:
    print("No API key found. Please check your config.js file.")
    sys.exit(1)

# Now you can import Cursor and other libraries
try:
    import openai
    print("OpenAI library imported successfully (for Cursor compatibility)")
except ImportError:
    print("OpenAI library not found. Install with: pip install openai")

# Import llama_index
try:
    from llama_index.core import VectorStoreIndex, SimpleDirectoryReader, Document
    from llama_index.llms.openai import OpenAI
    from llama_index.embeddings.openai import OpenAIEmbedding
    print("LlamaIndex library imported successfully")
except ImportError:
    print("LlamaIndex library not found. Install with: pip install llama-index")

# Function to load documents from Weaviate
def load_documents_from_weaviate():
    """Load documents from Weaviate database and convert to LlamaIndex format"""
    try:
        # Connect to Weaviate using v4 client
        client = weaviate.connect_to_local()
        
        # Get all collections from Weaviate
        collections = client.collections.list_all()
        
        documents = []
        
        for collection_name in collections:
            print(f"Loading documents from collection: {collection_name}")
            
            # Get collection
            collection = client.collections.get(collection_name)
            
            # Get all objects from this collection
            result = collection.query.fetch_objects(limit=1000)
            
            for obj in result.objects:
                # Convert Weaviate object to text
                text_parts = []
                
                # Add all properties as text
                for key, value in obj.properties.items():
                    if value is not None:
                        if isinstance(value, str):
                            text_parts.append(f"{key}: {value}")
                        elif isinstance(value, (list, dict)):
                            text_parts.append(f"{key}: {json.dumps(value)}")
                        else:
                            text_parts.append(f"{key}: {str(value)}")
                
                if text_parts:
                    text = " | ".join(text_parts)
                    doc = Document(
                        text=text,
                        metadata={
                            "collection": collection_name,
                            "weaviate_id": str(obj.uuid)
                        }
                    )
                    documents.append(doc)
        
        client.close()
        print(f"Loaded {len(documents)} documents from Weaviate")
        return documents
        
    except Exception as e:
        print(f"Error loading documents from Weaviate: {e}")
        return []

# Main execution
if __name__ == "__main__":
    print("RAG System Starting...")
    print(f"Working directory: {os.getcwd()}")
    print(f"Config loaded from: {os.path.join(os.path.dirname(__file__), 'config.js')}")
    
    # Test Cursor connection
    if 'openai' in globals():
        try:
            # Initialize Cursor client (using OpenAI-compatible interface)
            client = openai.OpenAI(api_key=CURSOR_API_KEY)
            print("Cursor client initialized successfully")
        except Exception as e:
            print(f"Error initializing Cursor client: {e}")
    
    print("RAG system ready for use!")
    
    # Example usage with different ways to add documents
    if 'openai' in globals() and 'VectorStoreIndex' in globals():
        try:
            # Method 1: Create documents from text directly
            # documents = [
            #     Document(text="Weaviate is a vector database that enables semantic search and AI applications."),
            #     Document(text="Vector databases store data as high-dimensional vectors for similarity search."),
            #     Document(text="RAG (Retrieval-Augmented Generation) combines retrieval and generation for better AI responses.")
            # ]
            
            # Method 2: Load from files (uncomment to use)
            # documents = SimpleDirectoryReader('documents').load_data()
            
            # Method 3: Load from Weaviate (integrate with your existing DB)
            documents = load_documents_from_weaviate()
            
            if documents:
                print(f"Loaded {len(documents)} documents from Weaviate")
                
                # Create index
                index = VectorStoreIndex.from_documents(documents)
                query_engine = index.as_query_engine()
                
                # Test query
                response = query_engine.query("What is Weaviate?")
                print(f"Query response: {response}")
            else:
                print("No documents found in Weaviate. Please add some data first.")
            
        except Exception as e:
            print(f"Error creating RAG system: {e}")
    
    print("RAG system ready for use!")