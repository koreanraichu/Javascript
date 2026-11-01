const textTitle = document.querySelector('#title');
const textArea = document.querySelector('#textarea');
const textSave = document.querySelector('#save'); // 다운로드버튼
const textCopy = document.querySelector('#clipbrd'); // 복사버튼
const count = document.querySelector('.count'); // 그 있어요 페이지 하단에 글자 세주는 그거 
const fontSelection = document.querySelector('#fonts');
const fileOpen = document.querySelector('#textuploader'); // 파일 오우픈
const reset = document.querySelector('#reset'); // 내용 비우기(글꼴 유지됨)
const broom = document.querySelector('#broom'); // 줄바꿈 나가주세요 

// 토스트
const Copied = document.querySelector('.copied');
const Broomed = document.querySelector('.broomed');

// 오픈
fileOpen.addEventListener('change',(e)=>{
    const file = e.target.files[0]; //너도 배열이냐?
    if (!file) return; 

    textTitle.value = file.name.replace(/\.txt$/, '');

    const reader = new FileReader();
    reader.onload = function(event) {
        textArea.value = event.target.result;
        count.innerText = textArea.value.length;
    };
    
    reader.readAsText(file, 'utf-8');
})

textSave.addEventListener('click', async () => {
    const content = textArea.value;
    let fileName = textTitle.value.trim();
    if (fileName.length === 0) {
        fileName = 'Untitled.txt';
    } else {
        fileName = `${fileName}.txt`;
    }

    // File System Access API 지원 여부 확인
    if (window.showSaveFilePicker) {
        try {
            const options = {
                suggestedName: fileName,
                types: [{
                    description: 'Text Files',
                    accept: { 'text/plain': ['.txt'] },
                }],
            };
            
            // 저장 위치를 묻는 파일 탐색기 창 열기
            const handle = await window.showSaveFilePicker(options);
            const writable = await handle.createWritable();
            await writable.write(content);
            await writable.close();
            return; // 정상 저장 완료
        } catch (err) {
            // 사용자가 취소한 경우(AbortError)는 무시하고, 그 외 에러는 기존 방식으로 처리 가능
            if (err.name !== 'AbortError') {
                console.error('파일 저장 중 오류가 발생했습니다:', err);
            } else {
                return; // 사용자가 취소를 누른 경우 중단
            }
        }
    }

    // --- Fallback: 기존 다운로드 방식 (API를 지원하지 않는 브라우저용) ---
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = url;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }, 100);
});

// 글자수 셔주는거
textArea.addEventListener('keyup',()=>{
    count.innerText = textArea.value.length;
});

// 복사
textCopy.addEventListener('click',()=>{
    window.navigator.clipboard.writeText(textArea.value);
    Copied.style.top = "1%";
    setTimeout(() => {
        Copied.style.top = "-10%";
    }, 500)
})

// 내용만 비워주는거 
reset.addEventListener('click',()=>{
    textTitle.value = '';
    textArea.value = '';
    count.innerText = '0';
});

// 줄바꿈 정리 
broom.addEventListener('click', () => {
    let lines = textArea.value.replace(/\r\n/g, '\n').split('\n');

    let result = [];
    
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();

        // 빈 줄은 문단 구분용으로 유지
        if (line === '') {
            // 중복 빈 줄 방지
            if (result[result.length - 1] !== '') {
                result.push('');
            }
            continue;
        }

        result.push(line);
    }

    let text = result.join('\n');

    // 👉 대사 붙이기 (핵심)
    text = text.replace(/"\s*\n\s*"/g, '"\n"');

    textArea.value = text;

    Broomed.style.top = "1%";
    setTimeout(() => {
        Broomed.style.top = "-10%";
    }, 500)
});

//글꼴 전환 로직 간소회
fontSelection.addEventListener('change', (e) => {
    const selectedFont = e.target.value; // 선택된 option의 value 값을 가져옵니다.

    fontSelection.style.fontFamily = selectedFont;
    textTitle.style.fontFamily = selectedFont;
    textArea.style.fontFamily = selectedFont;
});

// Ctrl + S (또는 Cmd + S) 단축키 이벤트만 따로 추가
window.addEventListener('keydown', (e) => {
    // 사용자가 Ctrl(윈도우) 또는 Cmd(맥)를 누른 상태에서 's'를 눌렀을 때
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault(); // 브라우저 기본 '페이지 저장' 창이 뜨는 것을 막음
        textSave.click();   // 이미 만들어둔 버튼의 클릭 이벤트(다운로드)를 강제로 실행!
    }
});