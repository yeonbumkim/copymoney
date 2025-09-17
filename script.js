// 한국 돈 복사 게임 - 순수한 재미를 위한 가상 게임
class MoneyCopyGame {
    constructor() {
        this.totalAmount = 0;
        this.copyCount = 0;
        this.selectedMoney = null;
        this.autoMode = false;
        this.autoInterval = null;

        // 지폐 정보
        this.moneyTypes = {
            1000: {
                name: '천원',
                image: '1000won.jpeg'
            },
            5000: {
                name: '오천원',
                image: '5000won.jpeg'
            },
            10000: {
                name: '만원',
                image: '10000won.webp'
            },
            50000: {
                name: '오만원',
                image: '50000won.png'
            }
        };

        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }

    initializeElements() {
        // DOM 요소들
        this.totalAmountEl = document.getElementById('totalAmount');
        this.copyCountEl = document.getElementById('copyCount');
        this.selectedMoneyEl = document.getElementById('selectedMoney');
        this.copyBtn = document.getElementById('copyBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.autoBtn = document.getElementById('autoBtn');
        this.moneyDisplay = document.getElementById('moneyDisplay');
        this.moneyButtons = document.querySelectorAll('.money-btn');
    }

    bindEvents() {
        // 지폐 선택 버튼 이벤트
        this.moneyButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectMoney(parseInt(btn.dataset.value), btn.dataset.type);
            });
        });

        // 복사 버튼 이벤트
        this.copyBtn.addEventListener('click', () => {
            this.copyMoney();
        });

        // 전체 삭제 버튼 이벤트
        this.clearBtn.addEventListener('click', () => {
            this.clearAll();
        });

        // 자동 복사 버튼 이벤트
        this.autoBtn.addEventListener('click', () => {
            this.toggleAutoMode();
        });

        // 키보드 단축키
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.selectedMoney) {
                e.preventDefault();
                this.copyMoney();
            }
            if (e.key >= '1' && e.key <= '4') {
                const values = [1000, 5000, 10000, 50000];
                const value = values[parseInt(e.key) - 1];
                const type = this.moneyTypes[value].name;
                this.selectMoney(value, type);
            }
        });
    }

    selectMoney(value, type) {
        // 기존 선택 해제
        this.moneyButtons.forEach(btn => btn.classList.remove('selected'));

        // 새로운 선택
        const selectedBtn = document.querySelector(`[data-value="${value}"]`);
        selectedBtn.classList.add('selected');

        this.selectedMoney = { value, type };
        this.copyBtn.disabled = false;
        this.updateDisplay();

        // 선택 효과음 (선택사항)
        this.playSelectSound();
    }

    copyMoney() {
        if (!this.selectedMoney) return;

        // 통계 업데이트
        this.totalAmount += this.selectedMoney.value;
        this.copyCount++;

        // 지폐 애니메이션과 함께 추가
        this.createMoneyElement();

        // 화면 업데이트
        this.updateDisplay();

        // 복사 효과음 (선택사항)
        this.playCopySound();

        // 축하 효과 (특정 금액 달성 시)
        this.checkMilestones();
    }

    createMoneyElement() {
        const moneyItem = document.createElement('div');
        moneyItem.className = 'money-item';
        moneyItem.style.backgroundImage = `url(${this.moneyTypes[this.selectedMoney.value].image})`;
        moneyItem.title = `${this.selectedMoney.type} (${this.selectedMoney.value.toLocaleString()}원)`;

        // 랜덤 위치에 생성 (약간의 회전 포함)
        const randomRotation = Math.random() * 20 - 10; // -10도 ~ +10도
        moneyItem.style.transform = `rotate(${randomRotation}deg)`;

        // 클릭해서 개별 삭제 기능
        moneyItem.addEventListener('click', () => {
            this.removeMoney(moneyItem, this.selectedMoney.value);
        });

        this.moneyDisplay.appendChild(moneyItem);

        // 너무 많은 지폐가 쌓이면 자동으로 오래된 것 제거
        if (this.moneyDisplay.children.length > 200) {
            const firstChild = this.moneyDisplay.firstElementChild;
            if (firstChild) {
                const removedValue = parseInt(firstChild.title.match(/\d+/)[0]);
                this.totalAmount -= removedValue;
                this.copyCount--;
                firstChild.remove();
            }
        }
    }

    removeMoney(element, value) {
        // 클릭한 지폐 제거
        element.style.animation = 'moneyFall 0.3s ease-in reverse';
        setTimeout(() => {
            if (element.parentNode) {
                element.remove();
                this.totalAmount -= value;
                this.copyCount--;
                this.updateDisplay();
            }
        }, 300);
    }

    clearAll() {
        if (this.copyCount === 0) return;

        // 확인 대화상자
        if (confirm(`정말로 모든 돈(${this.totalAmount.toLocaleString()}원)을 지우시겠습니까?`)) {
            this.moneyDisplay.innerHTML = '';
            this.totalAmount = 0;
            this.copyCount = 0;
            this.updateDisplay();

            // 자동 모드 해제
            if (this.autoMode) {
                this.toggleAutoMode();
            }
        }
    }

    toggleAutoMode() {
        if (!this.selectedMoney) {
            alert('먼저 복사할 지폐를 선택해주세요!');
            return;
        }

        this.autoMode = !this.autoMode;

        if (this.autoMode) {
            // 자동 복사 시작
            this.autoInterval = setInterval(() => {
                this.copyMoney();
            }, 200); // 200ms마다 복사

            this.autoBtn.textContent = '⚡ 자동 복사 (ON)';
            this.autoBtn.classList.add('auto-mode');
            this.copyBtn.disabled = true;
        } else {
            // 자동 복사 중지
            clearInterval(this.autoInterval);
            this.autoInterval = null;

            this.autoBtn.textContent = '⚡ 자동 복사 (OFF)';
            this.autoBtn.classList.remove('auto-mode');
            this.copyBtn.disabled = false;
        }
    }

    updateDisplay() {
        this.totalAmountEl.textContent = `${this.totalAmount.toLocaleString()}원`;
        this.copyCountEl.textContent = `${this.copyCount.toLocaleString()}회`;

        if (this.selectedMoney) {
            this.selectedMoneyEl.textContent = this.selectedMoney.type;
        } else {
            this.selectedMoneyEl.textContent = '없음';
        }
    }

    checkMilestones() {
        const milestones = [
            { amount: 100000, message: '🎉 10만원 달성! 부자가 되어가고 있어요!' },
            { amount: 1000000, message: '💰 100만원 달성! 이제 백만장자입니다!' },
            { amount: 10000000, message: '🏆 천만원 달성! 놀라운 부의 축적입니다!' },
            { amount: 100000000, message: '👑 억만장자 달성! 당신은 진정한 부자입니다!' }
        ];

        milestones.forEach(milestone => {
            if (this.totalAmount >= milestone.amount &&
                this.totalAmount - this.selectedMoney.value < milestone.amount) {
                this.showMilestoneAlert(milestone.message);
            }
        });
    }

    showMilestoneAlert(message) {
        // 축하 메시지 표시
        const alert = document.createElement('div');
        alert.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #f39c12, #e67e22);
            color: white;
            padding: 20px 30px;
            border-radius: 15px;
            font-size: 1.2em;
            font-weight: bold;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            z-index: 1000;
            animation: milestoneAlert 3s ease-out forwards;
        `;
        alert.textContent = message;

        // CSS 애니메이션 추가
        const style = document.createElement('style');
        style.textContent = `
            @keyframes milestoneAlert {
                0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                20% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
                80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(alert);

        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
            if (style.parentNode) {
                style.remove();
            }
        }, 3000);
    }

    playSelectSound() {
        // 간단한 선택 효과음 (Web Audio API 사용)
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            // 오디오 지원하지 않는 경우 무시
        }
    }

    playCopySound() {
        // 간단한 복사 효과음
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(1200, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(1600, audioContext.currentTime + 0.05);
            gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            // 오디오 지원하지 않는 경우 무시
        }
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    const game = new MoneyCopyGame();

    // 게임 정보 표시
    console.log('🎮 한국 돈 복사 게임이 시작되었습니다!');
    console.log('📝 이것은 순수한 재미를 위한 가상 게임입니다.');
    console.log('⌨️ 키보드 단축키: 1-4번 키로 지폐 선택, 스페이스바로 복사');

    // 게임 설명 팝업 (첫 방문자용)
    setTimeout(() => {
        if (!localStorage.getItem('moneyGameVisited')) {
            alert('🎮 한국 돈 복사 게임에 오신 것을 환영합니다!\n\n' +
                  '📖 게임 방법:\n' +
                  '1. 복사하고 싶은 지폐를 선택하세요\n' +
                  '2. "돈 복사하기!" 버튼을 클릭하세요\n' +
                  '3. 자동 복사 모드로 빠르게 돈을 모아보세요\n\n' +
                  '⚠️ 이것은 순수한 재미를 위한 가상 게임입니다.');
            localStorage.setItem('moneyGameVisited', 'true');
        }
    }, 1000);
});