export interface AssistantChatRequest {
  message: string;
  previousInteractionId?: string;
}

export interface AssistantListingRecommendation {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  images: string[];
}

export interface AssistantChatResponse {
  message: string;
  interactionId: string;
  listingRecommendations?: AssistantListingRecommendation[];
}

const API_BASE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:5000';

export async function sendChatMessage(
  request: AssistantChatRequest
): Promise<AssistantChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/assistant/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMessage = data.message || 'Failed to send message';
    console.error('Error sending chat message:', data);
    throw new Error(errorMessage);
  }

  return data.data;
}
