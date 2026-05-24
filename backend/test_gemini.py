import os
import sys
from dotenv import load_dotenv

# Load env variables
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("Error: GEMINI_API_KEY not found in env.")
    sys.exit(1)

print(f"Testing Gemini API Key: {api_key[:6]}...{api_key[-4:] if len(api_key) > 10 else ''}")

# Set the GOOGLE_API_KEY environment variable for the SDKs
os.environ["GOOGLE_API_KEY"] = api_key

try:
    print("\n--- 1. Testing Google Generative AI list_models ---")
    import google.generativeai as genai
    genai.configure(api_key=api_key)
    
    available_models = []
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            available_models.append(m.name)
            print(f"- {m.name} (supports generateContent)")
            
    if not available_models:
        print("Warning: No models supported for generateContent were returned by list_models.")
except Exception as e:
    print(f"Error during list_models: {e}")

try:
    print("\n--- 2. Testing LangChain ChatGoogleGenerativeAI (v1beta) ---")
    from langchain_google_genai import ChatGoogleGenerativeAI
    llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", temperature=0)
    res = llm.invoke("Say hello")
    print(f"Success! Response: {res.content}")
except Exception as e:
    print(f"Error with ChatGoogleGenerativeAI (v1beta): {e}")

try:
    print("\n--- 3. Testing LangChain ChatGoogleGenerativeAI with API version v1 ---")
    from langchain_google_genai import ChatGoogleGenerativeAI
    llm = ChatGoogleGenerativeAI(model="gemini-1.5-flash", api_version="v1", temperature=0)
    res = llm.invoke("Say hello")
    print(f"Success! Response: {res.content}")
except Exception as e:
    print(f"Error with ChatGoogleGenerativeAI (v1): {e}")
