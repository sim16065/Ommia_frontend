// 백엔드 없이 화면을 띄우기 위한 목 API.
// /config.js가 목 모드일 때 이 파일을 함께 내려주고, fetch를 가로채 백엔드(Ommia_backend main) DTO 형태로 응답한다.
(() => {
    const BASE = '/mock-api';
    const ME = { userId: 1, email: 'ommia@example.com', nickname: 'ommia', profileImageUrl: null };
    const now = Date.now();
    const iso = minutesAgo => new Date(now - minutesAgo * 60000).toISOString().slice(0, 19);

    const TITLES = [
        '겨울 레이어드, 코트 안에 뭐 입으세요?', '오버핏 셔츠 하나로 3가지 코디', '요즘 꽂힌 브라운 톤 조합',
        '첫 출근룩 고민입니다', '스니커즈 vs 로퍼, 데일리로 뭐가 나을까', '빈티지 데님 핏 비교 후기',
        '미니멀 옷장 30벌로 버티기', '니트 보풀 관리 팁 공유해요', '모노톤 코디에 포인트 주는 법',
        '가성비 아우터 추천 부탁드려요', '키 작은 사람 와이드 팬츠 괜찮나요', '주말 전시회 갈 때 입은 옷',
    ];
    const posts = Array.from({ length: 25 }, (_, i) => {
        const id = 25 - i;
        return {
            id,
            userId: id % 3 === 0 ? 1 : id + 1,
            nickname: id % 3 === 0 ? 'ommia' : `user${id}`,
            profileImageUrl: null,
            title: TITLES[i % TITLES.length],
            content: '오늘 입은 코디 공유합니다.\n색 조합이나 핏에 대해 의견 주세요.',
            imageUrl: null,
            stats: { likeCount: (id * 7) % 40, viewCount: id * 31, commentCount: (id * 3) % 12 },
            isLiked: id % 4 === 0,
            createdAt: iso(i * 95),
            updatedAt: iso(i * 95),
        };
    });
    const comments = Array.from({ length: 12 }, (_, i) => ({
        id: 100 - i,
        postId: 0,
        author: { userId: i % 4 === 0 ? 1 : i + 2, nickname: i % 4 === 0 ? 'ommia' : `user${i + 2}`, profileImageUrl: null },
        content: i % 2 ? '색 조합 좋네요!' : '저도 비슷하게 입는데 신발이 궁금해요.\n어디 제품인가요?',
        createdAt: iso(i * 20),
        updatedAt: iso(i * 20),
    }));

    const PAGE_SIZE = 10;
    const ok = (data, message = 'OK', status = 200) => ({ status, body: { code: 'SUCCESS', message, data } });
    const fail = (status, code, message) => ({ status, body: { code, message, data: null } });

    const routes = [
        ['POST', /^\/auth\/login$/, () => ok({ userId: ME.userId, accessToken: 'mock-token' })],
        ['GET', /^\/users\/me$/, () => ok(ME)],
        ['PATCH', /^\/users\/me(\/password)?$/, () => ok(null)],
        ['DELETE', /^\/users\/me$/, () => ok(null)],
        ['POST', /^\/users$/, () => ok({ userId: 99 }, 'OK', 201)],
        ['GET', /^\/posts$/, url => {
            const page = Math.max(parseInt(url.searchParams.get('page') || '1', 10), 1);
            const totalPages = Math.ceil(posts.length / PAGE_SIZE);
            return ok({
                posts: posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
                currentPage: page, pageSize: PAGE_SIZE, totalCount: posts.length,
                totalPages, hasNext: page < totalPages,
            });
        }],
        ['POST', /^\/posts$/, () => ok(posts[0], 'OK', 201)],
        ['GET', /^\/posts\/(\d+)$/, (url, m) => {
            const post = posts.find(p => p.id === Number(m[1]));
            return post ? ok(post) : fail(404, 'POST_NOT_FOUND', '게시물을 찾을 수 없습니다.');
        }],
        ['PUT', /^\/posts\/(\d+)$/, () => ok(null)],
        ['DELETE', /^\/posts\/(\d+)$/, () => ok(null)],
        ['POST', /^\/posts\/(\d+)\/likes$/, (url, m) => {
            const post = posts.find(p => p.id === Number(m[1]));
            return ok({ liked: true, likeCount: (post?.stats.likeCount ?? 0) + 1 });
        }],
        ['DELETE', /^\/posts\/(\d+)\/likes$/, (url, m) => {
            const post = posts.find(p => p.id === Number(m[1]));
            return ok({ liked: false, likeCount: post?.stats.likeCount ?? 0 });
        }],
        ['GET', /^\/posts\/(\d+)\/comments$/, (url, m) => {
            const size = parseInt(url.searchParams.get('pageSize') || '10', 10);
            const cursor = url.searchParams.get('cursor');
            const list = comments
                .filter(c => cursor === null || c.id < Number(cursor))
                .slice(0, size)
                .map(c => ({ ...c, postId: Number(m[1]) }));
            const last = list[list.length - 1];
            const hasNext = !!last && comments.some(c => c.id < last.id);
            return ok({ comments: list, nextCursor: hasNext ? last.id : null, pageSize: size, hasNext });
        }],
        ['POST', /^\/posts\/(\d+)\/comments$/, () => ok(comments[0], 'OK', 201)],
        ['PATCH', /^\/posts\/(\d+)\/comments\/(\d+)$/, () => ok(null)],
        ['DELETE', /^\/posts\/(\d+)\/comments\/(\d+)$/, () => ok(null)],
    ];

    const realFetch = window.fetch.bind(window);
    window.fetch = async (input, init = {}) => {
        const url = new URL(typeof input === 'string' ? input : input.url, location.href);
        if (!url.pathname.startsWith(BASE)) return realFetch(input, init);

        const path = url.pathname.slice(BASE.length) || '/';
        const method = (init.method || 'GET').toUpperCase();
        let result = fail(404, 'NOT_FOUND', '백엔드에 없는 API입니다.');
        for (const [m, pattern, handler] of routes) {
            const match = m === method && path.match(pattern);
            if (match) { result = handler(url, match); break; }
        }
        return new Response(JSON.stringify(result.body), {
            status: result.status,
            headers: { 'Content-Type': 'application/json' },
        });
    };

    // 로그인·회원가입 화면이 아니면 로그인된 상태로 시작
    const isAuthPage = /\/(login|signup)\.html$/.test(location.pathname);
    if (!isAuthPage && !localStorage.getItem('accessToken')) {
        localStorage.setItem('accessToken', 'mock-token');
    }
})();
