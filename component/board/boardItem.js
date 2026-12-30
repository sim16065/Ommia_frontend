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

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICON_PATHS = {
    like: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
    comment: ['M4 5h16v11H9l-5 4z'],
    view: ['M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z'],
};

const createIcon = type => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', `icon ${type}Icon`);
    ICON_PATHS[type].forEach(d => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        svg.appendChild(path);
    });
    if (type === 'view') {
        const circle = document.createElementNS(SVG_NS, 'circle');
        circle.setAttribute('cx', '12');
        circle.setAttribute('cy', '12');
        circle.setAttribute('r', '2.8');
        svg.appendChild(circle);
    }
    return svg;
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
    const liked = Boolean(post.isLiked);
    [
        ['like', stats.likeCount ?? 0, liked],
        ['comment', stats.commentCount ?? 0, false],
        ['view', stats.viewCount ?? 0, false],
    ].forEach(([type, count, active]) => {
        const item = createElement('span', `stat ${type}`);
        if (active) item.classList.add('is-active');
        item.appendChild(createIcon(type));
        item.appendChild(document.createTextNode(String(count)));
        info.appendChild(item);
    });
    body.appendChild(info);

    link.appendChild(body);
    return link;
};

export default BoardItem;
