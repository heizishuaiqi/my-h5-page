/**
 * 医保社保知识科普 - 通用JavaScript文件
 * 包含页面跳转、交互逻辑、工具函数等
 */

// ========== 页面跳转函数 ==========

/**
 * 通用页面跳转函数
 * @param {string} pageName - 页面名称（不包含.html）
 */
function navigateTo(pageName) {
    window.location.href = pageName + '.html';
}

/**
 * 返回上一页
 */
function goBack() {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        goHome();
    }
}

/**
 * 返回首页
 */
function goHome() {
    window.location.href = 'home.html';
}

// ========== 具体功能页面跳转 ==========

function goToTaxCalculator() {
    navigateTo('tax_calculator');
}

function goToMinimumWage() {
    navigateTo('minimum_wage');
}

function goToContributionRatio() {
    navigateTo('contribution_ratio');
}

function goToDrugDirectory() {
    navigateTo('drug_directory');
}

function goToMaternityAllowance() {
    navigateTo('maternity_allowance');
}

function goToReimbursementProcess() {
    navigateTo('reimbursement_process');
}

// ========== 查询页面跳转 ==========

function goToMedicalInsuranceQuery() {
    navigateTo('medical_insurance_query');
}

function goToSocialSecurityQuery() {
    navigateTo('social_security_query');
}

// ========== 协议页面跳转 ==========

function openPrivacyPolicy() {
    navigateTo('privacy_policy');
}

function openUserAgreement() {
    navigateTo('user_agreement');
}

function openHelpCenter() {
    navigateTo('help_center');
}

function openNewsDetail(title) {
    // 可以通过URL参数传递文章标题
    navigateTo('news_article_detail');
}

// ========== 问答交互逻辑 ==========

/**
 * 切换问答项目的展开/收起状态
 * @param {HTMLElement} element - 点击的问题元素
 */
function toggleAnswer(element) {
    const answer = element.nextElementSibling;
    const toggle = element.querySelector('.toggle');
    const isExpanded = answer.classList.contains('show');

    if (isExpanded) {
        // 收起
        answer.classList.remove('show');
        toggle.textContent = '▼';
        element.classList.remove('expanded');
    } else {
        // 展开
        answer.classList.add('show');
        toggle.textContent = '▲';
        element.classList.add('expanded');

        // 平滑滚动到展开的内容
        setTimeout(() => {
            answer.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest'
            });
        }, 100);
    }
}

/**
 * 展开所有问答
 */
function expandAllAnswers() {
    const questions = document.querySelectorAll('.question');
    questions.forEach(question => {
        const answer = question.nextElementSibling;
        const toggle = question.querySelector('.toggle');

        if (!answer.classList.contains('show')) {
            answer.classList.add('show');
            toggle.textContent = '▲';
            question.classList.add('expanded');
        }
    });
}

/**
 * 收起所有问答
 */
function collapseAllAnswers() {
    const questions = document.querySelectorAll('.question');
    questions.forEach(question => {
        const answer = question.nextElementSibling;
        const toggle = question.querySelector('.toggle');

        if (answer.classList.contains('show')) {
            answer.classList.remove('show');
            toggle.textContent = '▼';
            question.classList.remove('expanded');
        }
    });
}

// ========== 个税计算器逻辑 ==========

/**
 * 2025年个人所得税税率表
 */
const TAX_BRACKETS_2025 = [
    { min: 0, max: 36000, rate: 0.03, deduction: 0 },           // 3%
    { min: 36000, max: 144000, rate: 0.10, deduction: 2520 },  // 10%
    { min: 144000, max: 300000, rate: 0.20, deduction: 16920 }, // 20%
    { min: 300000, max: 420000, rate: 0.25, deduction: 31920 }, // 25%
    { min: 420000, max: 660000, rate: 0.30, deduction: 52920 }, // 30%
    { min: 660000, max: 960000, rate: 0.35, deduction: 85920 }, // 35%
    { min: 960000, max: Infinity, rate: 0.45, deduction: 181920 } // 45%
];

/**
 * 计算个人所得税
 */
function calculatePersonalTax() {
    // 获取输入值
    const monthlyIncome = parseFloat(document.getElementById('monthlyIncome')?.value) || 0;
    const socialInsurance = parseFloat(document.getElementById('socialInsurance')?.value) || 0;
    const housingFund = parseFloat(document.getElementById('housingFund')?.value) || 0;
    const additionalDeduction = parseFloat(document.getElementById('additionalDeduction')?.value) || 0;

    // 计算年收入
    const annualIncome = monthlyIncome * 12;

    // 计算应纳税所得额
    const basicDeduction = 60000; // 基本减除费用5000/月 * 12月
    const totalDeductions = socialInsurance * 12 + housingFund * 12 + additionalDeduction + basicDeduction;
    const taxableIncome = Math.max(0, annualIncome - totalDeductions);

    // 查找适用税率
    let tax = 0;
    let applicableRate = 0;
    let quickDeduction = 0;

    for (let bracket of TAX_BRACKETS_2025) {
        if (taxableIncome > bracket.min && taxableIncome <= bracket.max) {
            tax = taxableIncome * bracket.rate - bracket.deduction;
            applicableRate = bracket.rate;
            quickDeduction = bracket.deduction;
            break;
        }
    }

    // 计算税后收入
    const monthlyTax = tax / 12;
    const monthlyAfterTax = monthlyIncome - monthlyTax - (socialInsurance + housingFund);
    const annualAfterTax = annualIncome - tax - (socialInsurance * 12 + housingFund * 12);

    // 显示结果
    displayTaxResult({
        monthlyIncome,
        annualIncome,
        taxableIncome,
        tax,
        monthlyTax,
        monthlyAfterTax,
        annualAfterTax,
        applicableRate,
        quickDeduction
    });
}

/**
 * 显示个税计算结果
 */
function displayTaxResult(result) {
    const resultContainer = document.getElementById('taxResult');
    if (!resultContainer) return;

    resultContainer.innerHTML = `
        <div class="result-card">
            <h3>计算结果</h3>
            <div class="result-item">
                <span>月应纳税额</span>
                <span class="result-value">¥${result.monthlyTax.toFixed(2)}</span>
            </div>
            <div class="result-item">
                <span>月税后收入</span>
                <span class="result-value">¥${result.monthlyAfterTax.toFixed(2)}</span>
            </div>
            <div class="result-detail">
                <p><strong>详细信息：</strong></p>
                <p>年收入：¥${result.annualIncome.toLocaleString()}</p>
                <p>应纳税所得额：¥${result.taxableIncome.toLocaleString()}</p>
                <p>适用税率：${(result.applicableRate * 100).toFixed(1)}%</p>
                <p>年应纳税额：¥${result.tax.toFixed(2)}</p>
                <p>年税后收入：¥${result.annualAfterTax.toFixed(2)}</p>
            </div>
        </div>
    `;

    resultContainer.style.display = 'block';

    // 平滑滚动到结果
    setTimeout(() => {
        resultContainer.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
        });
    }, 100);
}

// ========== 工具函数 ==========

/**
 * 格式化货币数字
 * @param {number} amount - 金额
 * @returns {string} 格式化后的货币字符串
 */
function formatCurrency(amount) {
    return '¥' + amount.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

/**
 * 格式化数字（千分位）
 * @param {number} number - 数字
 * @returns {string} 格式化后的数字字符串
 */
function formatNumber(number) {
    return number.toLocaleString('zh-CN');
}

/**
 * 防抖函数
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} limit - 限制时间（毫秒）
 * @returns {Function} 节流后的函数
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ========== 页面加载和初始化 ==========

/**
 * 页面DOM加载完成后执行
 */
document.addEventListener('DOMContentLoaded', function() {
    // 添加页面淡入动画
    document.body.classList.add('fade-in');

    // 初始化所有交互元素
    initializeInteractiveElements();

    // 检查网络连接状态
    checkNetworkStatus();

    // 添加返回按钮事件监听
    const backButton = document.querySelector('.back-button');
    if (backButton) {
        backButton.addEventListener('click', goBack);
    }

    // 为所有卡片添加点击波纹效果
    addRippleEffect();
});

/**
 * 初始化交互元素
 */
function initializeInteractiveElements() {
    // 初始化问答切换
    const questions = document.querySelectorAll('.question');
    questions.forEach(question => {
        question.addEventListener('click', () => toggleAnswer(question));
    });

    // 初始化新闻卡片点击
    const newsItems = document.querySelectorAll('.news-item');
    newsItems.forEach(item => {
        item.addEventListener('click', () => {
            const title = item.querySelector('h3')?.textContent || '';
            openNewsDetail(title);
        });
    });

    // 初始化表单验证
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
    });
}

/**
 * 处理表单提交
 */
function handleFormSubmit(event) {
    event.preventDefault();

    // 根据表单类型执行不同的处理逻辑
    const form = event.target;
    const formId = form.id;

    switch (formId) {
        case 'taxCalculatorForm':
            calculatePersonalTax();
            break;
        default:
            console.log('Unknown form submitted:', formId);
    }
}

/**
 * 检查网络连接状态
 */
function checkNetworkStatus() {
    if (!navigator.onLine) {
        showOfflineNotice();
    }

    // 监听网络状态变化
    window.addEventListener('online', hideOfflineNotice);
    window.addEventListener('offline', showOfflineNotice);
}

/**
 * 显示离线提示
 */
function showOfflineNotice() {
    let notice = document.getElementById('offlineNotice');
    if (!notice) {
        notice = document.createElement('div');
        notice.id = 'offlineNotice';
        notice.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                background-color: var(--md-sys-color-error);
                color: var(--md-sys-color-on-error);
                text-align: center;
                padding: 12px;
                z-index: 1000;
                font-size: 14px;
            ">
                网络连接已断开，当前为离线模式
            </div>
        `;
        document.body.appendChild(notice);
    }
}

/**
 * 隐藏离线提示
 */
function hideOfflineNotice() {
    const notice = document.getElementById('offlineNotice');
    if (notice) {
        notice.remove();
    }
}

/**
 * 为卡片添加点击波纹效果
 */
function addRippleEffect() {
    const clickableElements = document.querySelectorAll('.action-item, .news-item, .profile-menu-item, .qa-item .question');

    clickableElements.forEach(element => {
        element.addEventListener('click', createRipple);
    });
}

/**
 * 创建波纹效果
 */
function createRipple(event) {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - radius;
    const y = event.clientY - rect.top - radius;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${x}px`;
    circle.style.top = `${y}px`;
    circle.style.position = 'absolute';
    circle.style.borderRadius = '50%';
    circle.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
    circle.style.transform = 'scale(0)';
    circle.style.animation = 'ripple 600ms linear';
    circle.style.pointerEvents = 'none';

    button.style.position = 'relative';
    button.style.overflow = 'hidden';

    const ripple = button.querySelector('.ripple');
    if (ripple) {
        ripple.remove();
    }

    circle.classList.add('ripple');
    button.appendChild(circle);

    // 添加CSS动画
    if (!document.querySelector('#rippleStyle')) {
        const style = document.createElement('style');
        style.id = 'rippleStyle';
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        circle.remove();
    }, 600);
}

// ========== 错误处理 ==========

/**
 * 全局错误处理
 */
window.addEventListener('error', function(event) {
    console.error('页面错误:', event.error);
    showErrorNotice('页面出现错误，请刷新重试');
});

/**
 * 显示错误提示
 */
function showErrorNotice(message) {
    const notice = document.createElement('div');
    notice.innerHTML = `
        <div style="
            position: fixed;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            background-color: var(--md-sys-color-error);
            color: var(--md-sys-color-on-error);
            padding: 12px 24px;
            border-radius: 24px;
            z-index: 1000;
            font-size: 14px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        ">
            ${message}
        </div>
    `;

    document.body.appendChild(notice);

    setTimeout(() => {
        notice.remove();
    }, 3000);
}

// ========== 性能优化 ==========

/**
 * 图片懒加载
 */
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// 页面加载完成后执行图片懒加载
window.addEventListener('load', lazyLoadImages);

// ========== 导出给全局使用 ==========
window.MedicalKnowledgeApp = {
    navigate: navigateTo,
    goBack: goBack,
    goHome: goHome,
    toggleAnswer: toggleAnswer,
    calculatePersonalTax: calculatePersonalTax,
    formatCurrency: formatCurrency,
    formatNumber: formatNumber
};