// Supabase 프로젝트 정보 (anon/publishable key는 RLS로 보호되는 공개 가능한 값).
// day03/todoapp과 같은 Supabase 프로젝트를 재사용하며, kanban_ 접두어로 테이블만 구분한다.
(function (global) {
  global.KanbanConfig = {
    SUPABASE_URL: 'https://mkwodsholwmsgazddrqp.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_N9bJtyK3DyurZyldpaqC0A_0aa0q9oQ',
  };
})(window);
