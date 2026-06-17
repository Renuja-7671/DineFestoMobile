import api from './api';
import {API_ENDPOINTS} from '../config/api';
import {getApiErrorMessage} from '../utils/apiError';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatbotStatus {
  enabled: boolean;
  role: string;
}

const CHATBOT_TIMEOUT_MS = 60000;

export const getChatbotStatus = async (): Promise<ChatbotStatus> => {
  try {
    const response = await api.get(API_ENDPOINTS.CHATBOT_STATUS, {
      timeout: 20000,
    });
    return response.data.data as ChatbotStatus;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Unable to reach chat assistant'));
  }
};

export const sendChatMessage = async (
  message: string,
  history: ChatMessage[] = [],
) => {
  try {
    const response = await api.post(
      API_ENDPOINTS.CHATBOT_MESSAGE,
      {message, history},
      {timeout: CHATBOT_TIMEOUT_MS},
    );
    return response.data.data as {reply: string; role: string};
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Failed to send message'));
  }
};
