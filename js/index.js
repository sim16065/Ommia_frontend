import BoardItem from '../component/board/boardItem.js';
import Header from '../component/header/header.js';
import { authCheck, getServerUrl, prependChild, resolveImageUrl } from '../utils/function.js';
import { getPosts } from '../api/indexRequest.js';

const DEFAULT_PROFILE_IMAGE = '../public/image/profile/default.jpg';
const PAGE_BLOCK_SIZE = 5;
let currentPage = 1;
let totalPages = 1;
let isProcessing = false;

// getBoardItem 함수
const getBoardItem = async (page = 1) => {
    const result = await getPosts(page);
    if (!result.ok) {
        throw new Error('Failed to load post list.');
    }
    return result.data;
};

const setBoardItem = boardData => {
    const boardList = document.querySelector('.boardList');
    if (!boardList) return;
    boardList.replaceChildren(
        ...(boardData ?? []).map(data => BoardItem(data)).filter(Boolean),
    );
};

const createPageButton = (label, page, { active = false, disabled = false, ariaLabel } = {}) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pageButton';
    button.textContent = label;
    button.dataset.page = String(page);
    if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
    if (active) {
        button.classList.add('isActive');
        button.setAttribute('aria-current', 'page');
    }
    button.disabled = disabled || active;
    return button;
};

// 5개 단위 블록: [<] 1 2 3 4 5 [>]
const renderPagination = () => {
    const pagination = document.querySelector('.pagination');
    if (!pagination) return;
    pagination.innerHTML = '';
    if (totalPages <= 1) return;

    const blockStart =
        Math.floor((currentPage - 1) / PAGE_BLOCK_SIZE) * PAGE_BLOCK_SIZE + 1;
    const blockEnd = Math.min(blockStart + PAGE_BLOCK_SIZE - 1, totalPages);

    pagination.appendChild(
        createPageButton('<', blockStart - 1, {
            disabled: blockStart === 1,
            ariaLabel: '이전 페이지 묶음',
        }),
    );
    for (let page = blockStart; page <= blockEnd; page += 1) {
        pagination.appendChild(
            createPageButton(String(page), page, {
                active: page === currentPage,
            }),
        );
    }
    pagination.appendChild(
        createPageButton('>', blockEnd + 1, {
            disabled: blockEnd === totalPages,
            ariaLabel: '다음 페이지 묶음',
        }),
    );
};

const getPageFromUrl = () => {
    const page = parseInt(new URLSearchParams(location.search).get('page'), 10);
    return Number.isInteger(page) && page > 0 ? page : 1;
};

const syncPageToUrl = page => {
    const url = new URL(location.href);
    if (page === 1) url.searchParams.delete('page');
    else url.searchParams.set('page', String(page));
    history.pushState({ page }, '', url);
};

const loadBoardItems = async (page = 1, { pushHistory = false } = {}) => {
    if (isProcessing) return;
    isProcessing = true;

    try {
        const result = await getBoardItem(page);
        currentPage = result.currentPage ?? page;
        totalPages = Math.max(result.totalPages ?? 1, 1);

        // 범위를 벗어난 페이지 요청이면 마지막 페이지로 이동
        if ((result.posts ?? []).length === 0 && currentPage > totalPages) {
            isProcessing = false;
            await loadBoardItems(totalPages, { pushHistory });
            return;
        }

        setBoardItem(result.posts);
        const totalCountElement = document.querySelector('.totalCount');
        if (totalCountElement && result.totalCount !== undefined) {
            totalCountElement.textContent = `게시글 ${result.totalCount}개`;
        }
        renderPagination();
        if (pushHistory) syncPageToUrl(currentPage);
        window.scrollTo({ top: 0 });
    } catch (error) {
        console.error('Error fetching items:', error);
    } finally {
        isProcessing = false;
    }
};

const addPaginationEvent = () => {
    const pagination = document.querySelector('.pagination');
    if (!pagination) return;
    pagination.addEventListener('click', event => {
        const button = event.target.closest('.pageButton');
        if (!button || button.disabled) return;
        loadBoardItems(parseInt(button.dataset.page, 10), {
            pushHistory: true,
        });
    });

    // 뒤로/앞으로 가기 시 해당 페이지 다시 로드
    window.addEventListener('popstate', () => {
        loadBoardItems(getPageFromUrl());
    });
};

const init = async () => {
    try {
        const token = authCheck();
        if (!token) return;

        const response = await fetch(`${getServerUrl()}/users/me`, {
            headers: { Authorization: `Bearer ${token}` },
            credentials: 'include',
        });

        if (!response.ok) {
            window.location.href = '/html/login.html';
            return;
        }

        const { data } = await response.json();

        const profileImageUrl = resolveImageUrl(
            data.profileImageUrl,
            DEFAULT_PROFILE_IMAGE,
        );

        prependChild(
            document.body,
            Header('Community', 0, profileImageUrl),
        );

        await loadBoardItems(getPageFromUrl());

        addPaginationEvent();
    } catch (error) {
        console.error('Initialization failed:', error);
    }
};

init();
