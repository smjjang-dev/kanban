const test = require('node:test');
const assert = require('node:assert/strict');
const board = require('../js/board.js');

test('createBoard', () => {
  assert.deepEqual(board.createBoard(), { todo: [], inprogress: [], done: [] });
});

test('createCard', () => {
  const card = board.createCard('제목', '설명', 'fixed-id');
  assert.equal(card.id, 'fixed-id');
  assert.equal(card.title, '제목');
  assert.equal(card.description, '설명');
  assert.equal(typeof card.createdAt, 'string');
});

test('isValidColumn / isValidTitle', () => {
  assert.equal(board.isValidColumn('todo'), true);
  assert.equal(board.isValidColumn('unknown'), false);
  assert.equal(board.isValidTitle('hello'), true);
  assert.equal(board.isValidTitle('   '), false);
  assert.equal(board.isValidTitle(''), false);
});

test('addCard / deleteCard는 board를 변경하지 않고 새 객체를 반환한다', () => {
  const initial = board.createBoard();
  const card = board.createCard('A', '', 'a1');

  const added = board.addCard(initial, 'todo', card);
  assert.deepEqual(initial.todo, []);
  assert.deepEqual(added.todo, [card]);

  const deleted = board.deleteCard(added, 'todo', 'a1');
  assert.deepEqual(deleted.todo, []);
  assert.deepEqual(added.todo, [card]);
});

test('updateCard는 일치하는 id만 갱신한다', () => {
  let b = board.createBoard();
  b = board.addCard(b, 'todo', board.createCard('A', '', 'a1'));
  b = board.addCard(b, 'todo', board.createCard('B', '', 'b1'));

  const updated = board.updateCard(b, 'todo', 'a1', { title: 'A2' });
  assert.equal(updated.todo[0].title, 'A2');
  assert.equal(updated.todo[1].title, 'B');
});

test('findCard', () => {
  let b = board.createBoard();
  b = board.addCard(b, 'inprogress', board.createCard('A', '', 'a1'));

  const found = board.findCard(b, 'a1');
  assert.equal(found.columnId, 'inprogress');
  assert.equal(found.card.id, 'a1');

  assert.equal(board.findCard(b, 'missing'), null);
});

test('moveCard', async (t) => {
  await t.test('같은 컬럼 내에서 순서를 변경한다', () => {
    let b = board.createBoard();
    b = board.addCard(b, 'todo', board.createCard('A', '', 'a1'));
    b = board.addCard(b, 'todo', board.createCard('B', '', 'b1'));
    b = board.addCard(b, 'todo', board.createCard('C', '', 'c1'));

    const moved = board.moveCard(b, 'c1', 'todo', 'todo', 0);
    assert.deepEqual(
      moved.todo.map((c) => c.id),
      ['c1', 'a1', 'b1']
    );
  });

  await t.test('다른 컬럼으로 카드를 이동한다', () => {
    let b = board.createBoard();
    b = board.addCard(b, 'todo', board.createCard('A', '', 'a1'));
    b = board.addCard(b, 'done', board.createCard('B', '', 'b1'));

    const moved = board.moveCard(b, 'a1', 'todo', 'done', 0);
    assert.deepEqual(moved.todo, []);
    assert.deepEqual(
      moved.done.map((c) => c.id),
      ['a1', 'b1']
    );
  });

  await t.test('범위를 벗어난 index는 끝으로 보정된다', () => {
    let b = board.createBoard();
    b = board.addCard(b, 'todo', board.createCard('A', '', 'a1'));
    b = board.addCard(b, 'done', board.createCard('B', '', 'b1'));

    const moved = board.moveCard(b, 'a1', 'todo', 'done', 99);
    assert.deepEqual(
      moved.done.map((c) => c.id),
      ['b1', 'a1']
    );
  });

  await t.test('존재하지 않는 카드는 board를 그대로 반환한다', () => {
    const b = board.createBoard();
    const moved = board.moveCard(b, 'missing', 'todo', 'done', 0);
    assert.deepEqual(moved, b);
  });
});
