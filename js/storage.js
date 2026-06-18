// 보드 상태를 localStorage에 저장/로드. 브라우저 전용(app.js에서만 사용).
(function (global) {
  const STORAGE_KEY = 'kanban-board-v1';

  function loadBoard(defaultBoard) {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultBoard;
    } catch {
      return defaultBoard;
    }
  }

  function saveBoard(board) {
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  }

  global.BoardStorage = { STORAGE_KEY, loadBoard, saveBoard };
})(window);
