export const inMemoryStore = {
  users: [],
  chats: [],
  messages: []
};

let nextId = 1;

export const createMemoryId = () => {
  const value = `mem-${nextId}`;
  nextId += 1;
  return value;
};
