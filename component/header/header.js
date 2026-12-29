import { getServerUrl } from '../../utils/function.js';

const headerDropdownMenu = () => {
    const wrap = document.createElement('div');

    const modifyInfoLink = document.createElement('a');
    const modifyPasswordLink = document.createElement('a');
    const logoutLink = document.createElement('a');

    modifyInfoLink.textContent = '회원정보수정';
    modifyPasswordLink.textContent = '비밀번호수정';
    logoutLink.textContent = '로그아웃';

    modifyInfoLink.href = '/html/modifyInfo.html';
    modifyPasswordLink.href = '/html/modifyPassword.html';
    logoutLink.addEventListener('click', async () => {
        try {
            await fetch(`${getServerUrl()}/v1/auth/logout`, {
                method: 'POST',
                credentials: 'include',
            });
        } finally {
            location.href = '/html/login.html';
        }
    });

    wrap.classList.add('drop');

    wrap.appendChild(modifyInfoLink);
    wrap.appendChild(modifyPasswordLink);
    wrap.appendChild(logoutLink);

    return wrap;
};

// 로고(좌) / 글쓰기 버튼·프로필(우). 기존 호출 시그니처는 유지하며
// title, leftBtn은 더 이상 화면에 쓰이지 않는다.
// profileImage : 로그인 상태일 때 프로필 이미지 주소
const Header = (title, leftBtn = 0, profileImage = null) => {
    const headerElement = document.createElement('header');

    const logoLink = document.createElement('a');
    logoLink.classList.add('logo');
    logoLink.href = '/';
    logoLink.setAttribute('aria-label', 'Ommia 홈');
    const logoImg = document.createElement('img');
    logoImg.src = '/public/image/logo/ommia.svg';
    logoImg.alt = 'ommia,';
    logoLink.appendChild(logoImg);
    headerElement.appendChild(logoLink);

    const actions = document.createElement('div');
    actions.classList.add('actions');

    if (profileImage) {
        const writeLink = document.createElement('a');
        writeLink.classList.add('write');
        writeLink.href = '/html/board-write.html';
        writeLink.textContent = '글쓰기';
        actions.appendChild(writeLink);

        const profileWrap = document.createElement('div');
        profileWrap.classList.add('profile');

        const profileElement = document.createElement('img');
        profileElement.classList.add('profile');
        profileElement.loading = 'eager';
        profileElement.src = profileImage;

        const Drop = headerDropdownMenu();
        Drop.classList.add('none');

        profileElement.addEventListener('click', e => {
            Drop.classList.toggle('none');
            e.stopPropagation();
        });

        profileWrap.appendChild(profileElement);
        profileWrap.appendChild(Drop);
        actions.appendChild(profileWrap);
    }

    headerElement.appendChild(actions);

    return headerElement;
};

window.addEventListener('click', e => {
    const dropMenu = document.querySelector('.drop');
    if (dropMenu && !dropMenu.classList.contains('none')) {
        dropMenu.classList.add('none');
    }
});

export default Header;
