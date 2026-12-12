/**
 * survey.js
 * アンケート制御スクリプト
 * - 1問ずつステップ表示
 * - 選択後0.3秒で次の質問スライドイン
 * - 全4問完了後にサーベイ結果画面（遷移画面）を表示
 * - その後にLPコンテンツを表示
 */
(function () {
  'use strict';

  const TOTAL = 4;
  let currentQ = 1;
  let isTransitioning = false;

  // DOM参照
  const surveySection   = document.getElementById('survey-section');
  const surveyResult    = document.getElementById('survey-result');
  const lpContent       = document.getElementById('lp-content');
  const progressFill    = document.getElementById('progress-fill');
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
    var pct = (q / TOTAL) * 100;
    progressFill.style.width = pct + '%';
    progressCurrent.textContent = q;
  }

  /**
   * カードをアニメーション付きで表示
   */
  function showCard(q, scroll) {
    var card = getCard(q);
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
   * 1. survey-section の fixed を解除
   * 2. survey-result（遷移カード）を表示・アニメーション
   * 3. lp-content を survey-result の直後に表示
   */
  function completeSurvey() {
    setTimeout(function () {

      // ① survey-section を非表示にして DOM 上の高さをゼロにする
      //    これにより survey-result がページ最上部（top:0）に配置される
      surveySection.style.display = 'none';

      // ② ページを即座に最上部へ（アニメーションなし）
      window.scrollTo({ top: 0 });

      // ③ survey-result を表示
      surveyResult.classList.add('sr-visible');

      // ④ アニメーションをトリガー（二重 rAF で確実に）
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          surveyResult.classList.add('sr-animate');
        });
      });

      // ⑤ LP コンテンツを survey-result のすぐ下に表示
      //    遷移カードのアニメーションが落ち着くタイミングで出す
      setTimeout(function () {
        lpContent.classList.add('lp-visible');
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            lpContent.classList.add('lp-animate');
          });
        });
      }, 300);

    }, 400);
  }

  /**
   * ボタンクリック処理（イベント委譲）
   */
  document.getElementById('survey-cards-wrap').addEventListener('click', function (e) {
    var btn = e.target.closest('.survey-btn');
    if (!btn || isTransitioning) return;

    var q = parseInt(btn.dataset.q, 10);
    if (q !== currentQ) return;

    // 選択状態にする
    var card = getCard(q);
    var allBtns = card.querySelectorAll('.survey-btn');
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
