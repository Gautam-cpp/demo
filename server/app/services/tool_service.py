from app.tools.sentiment_tool import sentiment_analysis
from app.tools.comparison_tool import user_comparison
from app.tools.summarization_tool import chat_summary
from app.tools.keyword_tool import keyword_extraction
from app.tools.entity_extraction_tool import entity_extraction
from app.tools.topic_detection_tool import topic_detection
from app.tools.toxicity_tool import toxicity_detection
from app.tools.sarcasm_tool import sarcasm_detection
from app.tools.intent_classifier_tool import intent_classification
from app.tools.conversation_flow_tool import conversation_flow
from app.tools.user_activity_tool import user_activity
from app.tools.response_time_tool import response_time_analysis
from app.tools.streak_tool import conversation_streak
from app.tools.anomaly_detection_tool import anomaly_detection
from app.tools.trend_analysis_tool import trend_analysis
from app.tools.clustering_tool import message_clustering
from app.tools.language_detection_tool import language_detection
from app.tools.translation_tool import translation_tool
from app.tools.emoji_analysis_tool import emoji_analysis
from app.tools.readability_tool import readability_analysis
from app.tools.question_answering_tool import chat_question_answering

ALL_TOOLS = [
    sentiment_analysis,
    user_comparison,
    chat_summary,
    keyword_extraction,
    entity_extraction,
    topic_detection,
    toxicity_detection,
    sarcasm_detection,
    intent_classification,
    conversation_flow,
    user_activity,
    response_time_analysis,
    conversation_streak,
    anomaly_detection,
    trend_analysis,
    message_clustering,
    language_detection,
    translation_tool,
    emoji_analysis,
    readability_analysis,
    chat_question_answering,
]


def get_all_tools():
    """Return list of all LangChain tools."""
    return ALL_TOOLS
