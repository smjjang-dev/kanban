// 이메일/비밀번호 인증 + 세션 가드. day03/todoapp의 auth.js와 동일한 함수
// 시그니처를 쓰지만, ESM export 대신 전역(window.KanbanAuth)에 등록한다.
(function (global) {
  const supabase = global.KanbanSupabase;

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPassword(password) {
    return typeof password === 'string' && password.length >= 6;
  }

  function isValidNickname(nickname) {
    return typeof nickname === 'string' && nickname.trim().length > 0;
  }

  async function signUp({ email, password, nickname }) {
    if (!isValidEmail(email)) throw new Error('이메일 형식이 올바르지 않습니다.');
    if (!isValidPassword(password)) throw new Error('비밀번호는 6자 이상이어야 합니다.');
    if (!isValidNickname(nickname)) throw new Error('닉네임을 입력해주세요.');

    return supabase.auth.signUp({
      email,
      password,
      options: { data: { nickname: nickname.trim() } },
    });
  }

  async function signIn({ email, password }) {
    return supabase.auth.signInWithPassword({ email, password });
  }

  async function signOut() {
    return supabase.auth.signOut();
  }

  async function getSession() {
    const { data } = await supabase.auth.getSession();
    return data.session;
  }

  async function requireSession() {
    const session = await getSession();
    if (!session) {
      global.location.href = 'login.html';
      return null;
    }
    return session;
  }

  async function redirectIfAuthed() {
    const session = await getSession();
    if (session) {
      global.location.href = 'index.html';
    }
  }

  global.KanbanAuth = { signUp, signIn, signOut, getSession, requireSession, redirectIfAuthed };
})(window);
