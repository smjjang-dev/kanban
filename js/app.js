(function () {
  const { COLUMNS, createBoard, createCard, addCard, updateCard, deleteCard, moveCard } =
    window.BoardLogic;
  const BoardApi = window.BoardApi;
  const KanbanAuth = window.KanbanAuth;

  let board = createBoard();
  let boardId = null;
  let userId = null;
  // ui.adding: 카드 추가 폼이 열려 있는 컬럼 id, ui.editing: 수정 폼이 열려 있는 카드 id
  const ui = { adding: null, editing: null };

  const greetingEl = document.getElementById('greeting');
  const logoutBtn = document.getElementById('logout-btn');

  function closeForms() {
    ui.adding = null;
    ui.editing = null;
  }

  async function reloadFromServer() {
    const result = await BoardApi.fetchBoard(userId);
    boardId = result.boardId;
    board = result.board;
  }

  async function handleRemoteError(err) {
    console.error(err);
    alert('서버와 통신 중 오류가 발생했습니다. 최신 상태로 다시 불러옵니다.');
    await reloadFromServer();
    closeForms();
    render();
  }

  function createCardForm({ columnId, card }) {
    const form = document.createElement('form');
    form.className = 'card-form';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.placeholder = '제목';
    titleInput.required = true;
    titleInput.value = card ? card.title : '';

    const descInput = document.createElement('textarea');
    descInput.placeholder = '설명 (선택)';
    descInput.value = card ? card.description : '';

    const actions = document.createElement('div');
    actions.className = 'form-actions';

    if (card) {
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = '삭제';
      deleteBtn.addEventListener('click', async () => {
        try {
          await BoardApi.deleteCardRemote(card.id);
          board = deleteCard(board, columnId, card.id);
          closeForms();
          render();
        } catch (err) {
          await handleRemoteError(err);
        }
      });
      actions.appendChild(deleteBtn);
    }

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = '취소';
    cancelBtn.addEventListener('click', () => {
      closeForms();
      render();
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'save-btn';
    saveBtn.textContent = '저장';

    actions.appendChild(cancelBtn);
    actions.appendChild(saveBtn);

    form.appendChild(titleInput);
    form.appendChild(descInput);
    form.appendChild(actions);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = titleInput.value.trim();
      if (!title) return;
      const description = descInput.value.trim();

      try {
        if (card) {
          await BoardApi.updateCardRemote(card.id, { title, description });
          board = updateCard(board, columnId, card.id, { title, description });
        } else {
          const inserted = await BoardApi.insertCard(boardId, userId, columnId, {
            title,
            description,
            position: board[columnId].length,
          });
          board = addCard(board, columnId, inserted);
        }
        closeForms();
        render();
      } catch (err) {
        await handleRemoteError(err);
      }
    });

    return form;
  }

  function createCardElement(card, columnId) {
    const el = document.createElement('div');
    el.className = 'card';
    el.draggable = true;
    el.dataset.cardId = card.id;
    el.dataset.column = columnId;

    const title = document.createElement('div');
    title.className = 'card-title';
    title.textContent = card.title;
    el.appendChild(title);

    if (card.description) {
      const desc = document.createElement('div');
      desc.className = 'card-description';
      desc.textContent = card.description;
      el.appendChild(desc);
    }

    el.addEventListener('click', () => {
      ui.editing = card.id;
      ui.adding = null;
      render();
    });

    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData(
        'text/plain',
        JSON.stringify({ cardId: card.id, fromColumn: columnId })
      );
      el.classList.add('dragging');
    });

    el.addEventListener('dragend', () => {
      el.classList.remove('dragging');
    });

    return el;
  }

  function getDragAfterElement(container, y) {
    const cards = [...container.querySelectorAll('.card:not(.dragging)')];
    return cards.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
          return { offset, element: child };
        }
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, element: null }
    ).element;
  }

  function setupDropZone(listEl, columnId) {
    listEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      listEl.classList.add('drag-over');
    });

    listEl.addEventListener('dragleave', () => {
      listEl.classList.remove('drag-over');
    });

    listEl.addEventListener('drop', async (e) => {
      e.preventDefault();
      listEl.classList.remove('drag-over');
      const data = e.dataTransfer.getData('text/plain');
      if (!data) return;
      const { cardId, fromColumn } = JSON.parse(data);

      const afterElement = getDragAfterElement(listEl, e.clientY);
      const siblings = [...listEl.querySelectorAll('.card')];
      const toIndex = afterElement ? siblings.indexOf(afterElement) : siblings.length;

      board = moveCard(board, cardId, fromColumn, columnId, toIndex);
      render();

      try {
        if (fromColumn !== columnId) {
          await BoardApi.updatePositions(fromColumn, board[fromColumn]);
        }
        await BoardApi.updatePositions(columnId, board[columnId]);
      } catch (err) {
        await handleRemoteError(err);
      }
    });
  }

  function render() {
    COLUMNS.forEach((columnId) => {
      const listEl = document.querySelector(`[data-column-list="${columnId}"]`);
      const countEl = document.querySelector(`[data-count="${columnId}"]`);
      const addBtn = document.querySelector(`[data-add="${columnId}"]`);

      listEl.innerHTML = '';
      const cards = board[columnId];
      countEl.textContent = cards.length;

      cards.forEach((card) => {
        if (ui.editing === card.id) {
          listEl.appendChild(createCardForm({ columnId, card }));
        } else {
          listEl.appendChild(createCardElement(card, columnId));
        }
      });

      if (ui.adding === columnId) {
        listEl.appendChild(createCardForm({ columnId, card: null }));
        addBtn.style.display = 'none';
      } else {
        addBtn.style.display = '';
      }
    });
  }

  COLUMNS.forEach((columnId) => {
    const listEl = document.querySelector(`[data-column-list="${columnId}"]`);
    const addBtn = document.querySelector(`[data-add="${columnId}"]`);

    setupDropZone(listEl, columnId);

    addBtn.addEventListener('click', () => {
      ui.adding = columnId;
      ui.editing = null;
      render();
    });
  });

  logoutBtn.addEventListener('click', async () => {
    await KanbanAuth.signOut();
    window.location.href = 'login.html';
  });

  (async function init() {
    const session = await KanbanAuth.requireSession();
    if (!session) return;
    userId = session.user.id;

    const nickname = await BoardApi.fetchProfile(userId);
    greetingEl.textContent = `${nickname}님 안녕하세요`;

    await reloadFromServer();
    render();
  })();
})();
