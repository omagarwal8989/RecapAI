# # Actionableitems , decision , questions 

# from langchain_mistralai import ChatMistralAI
# from langchain_core.prompts import ChatPromptTemplate
# from langchain_core.output_parsers import StrOutputParser
# from langchain_core.runnables import RunnablePassthrough, RunnableLambda
# import os 


# def get_llm():
#     return ChatMistralAI(model = "mistral-small-latest", mistral_api_key = os.getenv("MISTRAL_API_KEY"),temperature=0.2)



# def build_chain(system_prompt : str):
#     llm = get_llm()
#     return (
#         RunnablePassthrough() | RunnableLambda(lambda x : {"text" : x}) |ChatPromptTemplate.from_messages([
#         ("system", system_prompt),
#         ("human","{text}"),
#     ]) | llm | StrOutputParser()
#     )

# def extract_action_items(transcript:str)->str:
#     chain = build_chain(
#          "You are an expert meeting analyst. From the meeting transcript, "
#         "extract all action items. For each provide:\n"
#         "- Task description\n"
#         "- Owner (who is responsible)\n"
#         "- Deadline (if mentioned, else write 'Not specified')\n\n"
#         "Format as a numbered list. If none found say 'No action items found.'"
#     )
#     return chain.invoke(transcript)


# def extract_key_decisions(transcript: str) -> str:
#     chain = build_chain(
#         "You are an expert meeting analyst. From the meeting transcript, "
#         "extract all key decisions made. Format as a numbered list. "
#         "If none found say 'No key decisions found.'"
#     )
#     return chain.invoke(transcript)


# def extract_questions(transcript: str) -> str:
#     chain = build_chain(
#         "From the meeting transcript, extract all unresolved questions "
#         "or topics needing follow-up. Format as a numbered list. "
#         "If none found say 'No open questions found.'"
#     )
#     return chain.invoke(transcript)









from langchain_mistralai import ChatMistralAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda
import os


def get_llm():
    return ChatMistralAI(model="mistral-small-latest", mistral_api_key=os.getenv("MISTRAL_API_KEY"), temperature=0.2)


EXTRACTION_PROMPT = """You are an expert meeting analyst. From the meeting transcript below, extract three things and return ONLY valid JSON, no other text:

{{
  "action_items": "numbered list as a single string, or 'No action items found.'",
  "key_decisions": "numbered list as a single string, or 'No key decisions found.'",
  "open_questions": "numbered list as a single string, or 'No open questions found.'"
}}

For action items, include task, owner (if mentioned), and deadline (if mentioned, else 'Not specified')."""


def extract_all(transcript: str) -> dict:
    """Single LLM call replacing the old 3 separate calls — same output shape."""
    llm = get_llm()
    parser = JsonOutputParser()

    chain = (
        RunnablePassthrough()
        | RunnableLambda(lambda x: {"text": x})
        | ChatPromptTemplate.from_messages([
            ("system", EXTRACTION_PROMPT),
            ("human", "{text}"),
        ])
        | llm
        | parser
    )

    result = chain.invoke(transcript)
    return {
        "action_items": result.get("action_items", "No action items found."),
        "key_decisions": result.get("key_decisions", "No key decisions found."),
        "open_questions": result.get("open_questions", "No open questions found."),
    }