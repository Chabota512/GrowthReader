import ChatMessage from '../ChatMessage';

export default function ChatMessageExample() {
  return (
    <div className="p-4 space-y-4">
      <ChatMessage
        role="user"
        content="How can I apply the principle of persistence?"
      />
      <ChatMessage
        role="assistant"
        content="Napoleon Hill emphasizes that persistence is the sustained effort necessary to induce faith. According to the book, persistence is a state of mind that can be cultivated through definite purpose and burning desire."
        source="book"
      />
      <ChatMessage
        role="user"
        content="Can you give me modern examples?"
      />
      <ChatMessage
        role="assistant"
        content="While this isn't directly from the book, modern examples include entrepreneurs like Elon Musk and Sara Blakely who faced numerous rejections but persisted with their vision."
        source="external"
      />
    </div>
  );
}
