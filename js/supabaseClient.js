// CDN UMD 빌드(<script src=".../@supabase/supabase-js@2">)가 전역 `supabase`
// 네임스페이스(createClient)를 제공한다. 우리 클라이언트 인스턴스는 이름이
// 겹치지 않도록 KanbanSupabase로 등록한다.
(function (global) {
  global.KanbanSupabase = global.supabase.createClient(
    global.KanbanConfig.SUPABASE_URL,
    global.KanbanConfig.SUPABASE_ANON_KEY
  );
})(window);
