// 순수 함수만 모은 보드 로직. DOM/localStorage에 의존하지 않아 node:test로 단위테스트 가능.
(function (global) {
  const COLUMNS = ['todo', 'inprogress', 'done'];
  const COLUMN_LABELS = { todo: '할 일', inprogress: '진행 중', done: '완료' };

  function generateId() {
    if (typeof global.crypto !== 'undefined' && global.crypto.randomUUID) {
      return global.crypto.randomUUID();
    }
    return `card-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function createBoard() {
    return { todo: [], inprogress: [], done: [] };
  }

  function createCard(title, description = '', id = generateId()) {
    return { id, title, description, createdAt: new Date().toISOString() };
  }

  function isValidColumn(columnId) {
    return COLUMNS.includes(columnId);
  }

  function isValidTitle(title) {
    return typeof title === 'string' && title.trim().length > 0;
  }

  function addCard(board, columnId, card) {
    return { ...board, [columnId]: [...board[columnId], card] };
  }

  function updateCard(board, columnId, cardId, updates) {
    return {
      ...board,
      [columnId]: board[columnId].map((card) =>
        card.id === cardId ? { ...card, ...updates } : card
      ),
    };
  }

  function deleteCard(board, columnId, cardId) {
    return { ...board, [columnId]: board[columnId].filter((card) => card.id !== cardId) };
  }

  function findCard(board, cardId) {
    for (const columnId of COLUMNS) {
      const card = board[columnId].find((c) => c.id === cardId);
      if (card) return { card, columnId };
    }
    return null;
  }

  function moveCard(board, cardId, fromColumnId, toColumnId, toIndex) {
    const card = board[fromColumnId].find((c) => c.id === cardId);
    if (!card) return board;

    const fromList = board[fromColumnId].filter((c) => c.id !== cardId);
    const toListSource = fromColumnId === toColumnId ? fromList : board[toColumnId];
    const clampedIndex = Math.max(0, Math.min(toIndex, toListSource.length));
    const toList = [
      ...toListSource.slice(0, clampedIndex),
      card,
      ...toListSource.slice(clampedIndex),
    ];

    if (fromColumnId === toColumnId) {
      return { ...board, [toColumnId]: toList };
    }
    return { ...board, [fromColumnId]: fromList, [toColumnId]: toList };
  }

  const api = {
    COLUMNS,
    COLUMN_LABELS,
    createBoard,
    createCard,
    isValidColumn,
    isValidTitle,
    addCard,
    updateCard,
    deleteCard,
    findCard,
    moveCard,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.BoardLogic = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
