import { formatDate } from '../utils/formatDate';

const ChatBox = ({ messages = [] }) => {
  return (
    <div style={{ marginTop: '12px' }}>
      {messages.map((message, index) => (
        <p key={`${message.sender || 'user'}-${index}`}>
				<strong>{message.sender?.name || message.sender || 'user'}:</strong> {message.text || message.content}
				{message.createdAt ? <span> ({formatDate(message.createdAt)})</span> : null}
        </p>
      ))}
    </div>
  );
};

export default ChatBox;
