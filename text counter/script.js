const inputarea = document.querySelector('#inputarea');
const counter = document.querySelector('.count');
const clearBtn = document.querySelector('#clearbtn');

// 얘는 쓸때마다 글자수가 가산됩니다. ㅇㅋ? ㅇㅇㅋ. 
inputarea.addEventListener('keyup',()=>{
    counter.innerText = inputarea.value.length;
});

// 클리어 버튼(클립보드는 지금 추가 몬함)
clearBtn.addEventListener('click', ()=>{
    inputarea.value = '';
    counter.innerText = 0; // 내용이 날아가는거니까 0되는게 맞죠옹 
});