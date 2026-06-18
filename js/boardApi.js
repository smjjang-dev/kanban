// storage.js(localStorage) 대체. board.js의 카드 모양({id, title, description,
// createdAt})과 호환되도록 kanban_cards row를 매핑하고, 동작별로 Supabase에
// CRUD 요청을 보낸다(전체 보드를 매번 덮어쓰는 방식 대신).
(function (global) {
  const supabase = global.KanbanSupabase;
  const { createBoard } = global.BoardLogic;

  function rowToCard(row) {
    return { id: row.id, title: row.title, description: row.description, createdAt: row.created_at };
  }

  async function fetchProfile(userId) {
    const { data, error } = await supabase
      .from('kanban_profiles')
      .select('nickname')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data.nickname;
  }

  async function fetchBoard(userId) {
    const { data: boardRow, error: boardError } = await supabase
      .from('kanban_boards')
      .select('id')
      .eq('user_id', userId)
      .limit(1)
      .single();
    if (boardError) throw boardError;

    const { data: cardRows, error: cardsError } = await supabase
      .from('kanban_cards')
      .select('*')
      .eq('board_id', boardRow.id)
      .order('position');
    if (cardsError) throw cardsError;

    const board = createBoard();
    for (const row of cardRows) {
      board[row.column_id].push(rowToCard(row));
    }
    return { boardId: boardRow.id, board };
  }

  async function insertCard(boardId, userId, columnId, { title, description, position }) {
    const { data, error } = await supabase
      .from('kanban_cards')
      .insert({ board_id: boardId, user_id: userId, column_id: columnId, title, description, position })
      .select()
      .single();
    if (error) throw error;
    return rowToCard(data);
  }

  async function updateCardRemote(cardId, updates) {
    const { error } = await supabase.from('kanban_cards').update(updates).eq('id', cardId);
    if (error) throw error;
  }

  async function deleteCardRemote(cardId) {
    const { error } = await supabase.from('kanban_cards').delete().eq('id', cardId);
    if (error) throw error;
  }

  // moveCard 이후의 컬럼 카드 배열을 받아 position(과 컬럼 이동 시 column_id)을 일괄 반영.
  async function updatePositions(columnId, cards) {
    const results = await Promise.all(
      cards.map((card, index) =>
        supabase.from('kanban_cards').update({ column_id: columnId, position: index }).eq('id', card.id)
      )
    );
    const failed = results.find((r) => r.error);
    if (failed) throw failed.error;
  }

  global.BoardApi = {
    fetchProfile,
    fetchBoard,
    insertCard,
    updateCardRemote,
    deleteCardRemote,
    updatePositions,
  };
})(window);
