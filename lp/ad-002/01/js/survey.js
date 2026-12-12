/**
 * survey.js
 * アンケート制御スクリプト
 * - 1問ずつステップ表示
 * - 選択後0.3秒で次の質問スライドイン
 * - 全4問完了後にLPコンテンツ表示
 */
(function () {
  'use strict';

  const TOTAL = 4;
  let currentQ = 1;
  let isTransitioning = false;

  // DOM参照
  const surveySection  = document.getElementById('survey-section');
  const lpContent      = document.getElementById('lp-content');
  const progressFill   = document.getElementById('progress-fill');
  const progressCurrent = document.getElementById('progress-current');

  /**
   * カードを取得
   */
  function getCard(q) {
    return document.querySelector('.survey-card[data-q="' + q + '"]');
  }

  /**
   * プログレスバー更新
   */
  function updateProgress(q) {
    const pct = (q / TOTAL) * 100;
    progressFill.style.width = pct + '%';
    progressCurrent.textContent = q;
  }

  /**
   * カードをアニメーション付きで表示
   */
  function showCard(q, scroll) {
    const card = getCard(q);
    if (!card) return;
    card.classList.add('active');
    // reflow を挟んでアニメーションをトリガー
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        card.classList.add('slide-in');
      });
    });
    // 初期表示（Q1）以外はスクロールをカードの先頭へ
    if (scroll) {
      setTimeout(function () {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  }

  /**
   * アンケート完了処理
   */
  function completeSurvey() {
    // 短いディレイ後にLPを表示
    setTimeout(function () {
      // survey-section の固定を解除
      surveySection.classList.add('survey-done');
      // LP表示
      lpContent.classList.add('lp-visible');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          lpContent.classList.add('lp-animate');
        });
      });
      // LPの先頭へスクロール
      window.scrollTo({ top: surveySection.offsetHeight, behavior: 'smooth' });
    }, 400);
  }

  /**
   * ボタンクリック処理（イベント委譲）
   */
  document.getElementById('survey-cards-wrap').addEventListener('click', function (e) {
    const btn = e.target.closest('.survey-btn');
    if (!btn || isTransitioning) return;

    const q = parseInt(btn.dataset.q, 10);
    if (q !== currentQ) return;

    // 選択状態にする
    const card = getCard(q);
    const allBtns = card.querySelectorAll('.survey-btn');
    allBtns.forEach(function (b) { b.classList.remove('selected'); });
    btn.classList.add('selected');

    isTransitioning = true;

    if (q < TOTAL) {
      // 次の質問へ
      setTimeout(function () {
        currentQ = q + 1;
        updateProgress(currentQ);
        showCard(currentQ, true);
        isTransitioning = false;
      }, 300);
    } else {
      // 全問完了
      updateProgress(TOTAL);
      completeSurvey();
      // isTransitioning は完了後なのでリセット不要
    }
  });

  /**
   * 初期表示：Q1をフェードイン
   */
  function init() {
    updateProgress(1);
    showCard(1, false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
