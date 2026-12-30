import { resolveImageUrl } from '../../utils/function.js';

const DEFAULT_PROFILE_IMAGE = '../public/image/profile/default.jpg';

// 상대 시간: 방금 전 / n분 전 / n시간 전 / n일 전, 30일 이상은 YYYY.MM.DD
export const formatRelativeTime = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 60) return '방금 전';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}분 전`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}시간 전`;
    const diffDay = Math.floor(diffHour / 24);
    if (diffDay < 30) return `${diffDay}일 전`;
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}.${mm}.${dd}`;
};

const createElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
};

const BoardItem = post => {
    const stats = post && post.stats;
    if (!post || !post.createdAt || !post.title || !post.nickname || !stats) {
        return null;
    }

    const link = createElement('a', 'boardItem');
    link.href = `/html/board.html?id=${encodeURIComponent(post.id)}`;

    const imageUrl = resolveImageUrl(post.imageUrl);
    if (imageUrl) {
        const thumb = createElement('div', 'thumb');
        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = '';
        img.loading = 'lazy';
        thumb.appendChild(img);
        link.appendChild(thumb);
    }

    const body = createElement('div', 'itemBody');

    const meta = createElement('div', 'meta');
    const profile = document.createElement('img');
    profile.className = 'avatar';
    profile.src = resolveImageUrl(post.profileImageUrl, DEFAULT_PROFILE_IMAGE);
    profile.alt = '';
    meta.appendChild(profile);
    meta.appendChild(createElement('span', 'writer', post.nickname));
    meta.appendChild(createElement('span', 'date', formatRelativeTime(post.createdAt)));
    body.appendChild(meta);

    body.appendChild(createElement('h2', 'title', post.title));
    if (post.content) {
        body.appendChild(createElement('p', 'summary', post.content));
    }

    const info = createElement('div', 'info');
    [
        ['좋아요', stats.likeCount ?? 0],
        ['댓글', stats.commentCount ?? 0],
        ['조회', stats.viewCount ?? 0],
    ].forEach(([label, count]) => {
        const item = createElement('span', 'stat', `${label} `);
        item.appendChild(createElement('b', null, String(count)));
        info.appendChild(item);
    });
    body.appendChild(info);

    link.appendChild(body);
    return link;
};

export default BoardItem;
