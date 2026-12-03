var accountConfigData = $('[name="shop-config"]').data('config');
/**
 * ARTICLE_CONTENT
 */
$(document).ready(function() {
  $(document).on("click", ".article-text img", function(event) {
    BigPicture({
      el: event.target
    });
  });

  $('.page-content table, .editor table').each(function(index, el) {
    var elWidth = $(el).width();
    var parentWidth = $(el).parent().width();
    if (elWidth > parentWidth) {
      $(el).addClass('table-responsive');
    }
  });
});

/**
 * CART
 */
$(document).ready(function() {
  var mainCart = new CartMan({
    declination: ["товар", "товара", "товаров"],
    hideCartItems: true, // Скрывать поля корзины при удалении? [data-item-id]
    counterTemplate: "%c%", // regexp %c% (%c% - counter)
    counterTemplateEmpty: null, // regexp %c% (Шаблон для пустой корзины)
    positionsTemplate: "%c%", // regexp %c% (%c% - counter)
    positionsTemplateEmpty: null, // regexp %c% (Шаблон для пустой корзины)
    counterItemsText: "В вашей корзине %c%&nbsp;%w%", // regexp %c%,%w% (%c% - counter, %w% - word)
    counterItemsTextEmpty: "В вашей корзине %c%&nbsp;%w%", // regexp %c%,%w% (%c% - counter, %w% - word)
    counterPositionText: "В вашей корзине %c%&nbsp;%w%", // regexp %c%,%w% (%c% - counter, %w% - word)
    counterPositionTextEmpty: "В вашей корзине %c%&nbsp;%w%", // regexp %c%,%w% (%c% - counter, %w% - word)
    updateItems: function(cart) {
      if (cart.order_lines.length == 0) {
        $("[data-cart-quick]").hide();
        $(".cart_sidebar").hide();
        $(".cart-item").hide();
        $(".cart-empty").removeClass("hide");
      }
      updateDiscount(cart);
    }
  });
});

function updateDiscount(cart) {
  if($('[data-discounts]').length == 0){
    return;
  }

  //  Обработка купона
  var discountsHtml =  '<div class="row flex-middle flex-between">';

  if(cart.errors && cart.errors.length > 0){
    for(var i = 0; i < cart.errors.length; i++){
      discountsHtml += '<div class="cell-12 m-b-10">' + cart.errors[i] + '</div>';
    }
  } else if (typeof cart.coupon !== 'undefined' && !cart.coupon.valid && cart.coupon.error) {
    discountsHtml += '<div class="cell-12 m-b-10">' + cart.coupon.error + '</div>';
  } else{
    for(var i = 0; i < cart.discounts.length; i++){
      var disc = cart.discounts[i];
      if(disc.percent == null){
        var discPrice = Shop.money.format(disc.discount);
      } else{
        var discPrice = '-' + disc.discount + '%';
      }

      discountsHtml += '<div class="cell-">' + disc.description + '</div>';
      discountsHtml += '<div class="cell-">' + discPrice + '</div>';
    }
  }

  discountsHtml += '</div>';

  $('[data-discounts]').html(discountsHtml);

  $('[data-basket-total-price]').html(Shop.money.format(cart.total_price));

  if(!cart.coupon) {
    $('[data-item-coupon]').val('');
  }else{
    var fldLength = cart.coupon.value.length;
    $('[data-item-coupon]').val(cart.coupon.value);
    if(cart.action && cart.action.method == "set_coupon") {
      $('[data-item-coupon]').get(0).setSelectionRange(fldLength, fldLength);
    }
  }
}

/**
 * CATEGORY
 */
$(document).ready(function() {
  $(".category_menu-item[data-tabs-container]").dataTabs({
    state: "accordion",
    useJqMethods: false
  });
});

/**
 * COLLECTION_FILTERS
 */
$(document).ready(function() {
  initCollectionFilter();

  $(document).on("click", "[data-open-filter]", function(event) {
    event.preventDefault();

    var thisEl = $(this);

    if(thisEl.hasClass('active')){
      thisEl.removeClass('active');
      $('[data-closed-filter]').removeClass('active');

      setTimeout(function(){
        $('[data-opened-filter]').addClass('cell-12').removeClass('cell-9');
      }, 500);
    } else{
      thisEl.addClass('active');
      $('[data-opened-filter]').addClass('cell-9').removeClass('cell-12');

      if($(window).width() >= 769){
        var scrollTo = thisEl.attr('href');

        var destination = $(scrollTo).offset().top - 20;
        jQuery("html:not(:animated),body:not(:animated)").animate({
          scrollTop: destination
        }, 800);
      }

      console.log(destination);

      setTimeout(function(){
        $('[data-closed-filter]').addClass('active');
      }, 500);
    }

  });

  $(document).on("click", "[data-close-filter]", function(event){
    event.preventDefault();

    $('[data-open-filter]').removeClass('active');
    $('[data-closed-filter]').removeClass('active');

    setTimeout(function(){
      $('[data-opened-filter]').addClass('cell-12').removeClass('cell-9');
    }, 500);
  });

  if($(window).width() > 768){
    $('[data-filter-active]').each(function(){
      $('[data-open-filter]').addClass('active');
      $('[data-opened-filter]').addClass('cell-9').removeClass('cell-12');

      setTimeout(function(){
        $('[data-closed-filter]').addClass('active');
      }, 500);
    });
  }
});

function initCollectionFilter() {
  $(".js-filter-section").dataTabs({
    state: "accordion",
    useJqMethods: false
  });
  $(".js-filter-range-slider").rangeSlider({
    force_edges: true
  });
  $(".js-filter-range-slider-price").rangeSlider({
    force_edges: true
  });
}

$(function() {
  $(document).on("change", ".js-filter-trigger", function(event) {
    var thisEl = $(this);
    var thisForm = thisEl.parents('form:first');
    var defaultSize = $('.js-show-page-size').html();
    var order_val = thisForm.find('[name="order"]').val();
    var page_size = thisForm.find('[name="page_size"]').val();

    formData = new FormData(thisForm.get(0));

    if(order_val == ''){
      $('[name="order"]').attr('disabled', 'disabled');
    }
    if(page_size == defaultSize){
     $('[name="page_size"]').attr('disabled', 'disabled');
    }

    thisForm.submit();
  });
  $(document)
    .on("click", "form label", function(event) {
      var $form = $(this).parents("form:first");
      var $filterItem = $(this).parents(".filter-item");
      var $checkbox = $filterItem.find(":checkbox");

      if ($form.hasClass("collection-filter")) {
        event.preventDefault();
        $checkbox.prop("checked", !$checkbox.prop("checked")).trigger("change");
      }
    })
    .on("change", "input:not(.js-filter-range-placeholder), select", function(
      event
    ) {
      var $form = $(this).parents("form:first");

      sendFilter($form, $(this));
    })
    .on("click", '[type="submit"]', function(event) {
      var $form = $(this).parents("form:first");

      if ($form.hasClass("collection-filter")) {
        event.preventDefault();
        sendFilter($form, $(event.target));
      }
    })
    .on("check", ".collection-filter", function(event) {
      sendFilter($(this), $(this));
    });

  function sendFilter($form, $source) {
    if (!$form.hasClass("collection-filter")) {
      return false;
    }

    var isSubmitOnChange = $form.data("submit-onchange");
    var isButton = $source.is("button");

    if (isSubmitOnChange || isButton) {
      $form.submit();
    }
  }
});

/**
 * COLLECTIONINFINITY
 */
$(document).ready(function() {
  /**
   * data-collection-infinity="{{ paginate.next.url }}"
   * атрибут стоит на родителе карточек коллекции
   */

  if ($("[data-collection-infinity]").length) {
    var html = document.documentElement;
    $(window).on("scroll", function(event) {
      var scrollTop = html.scrollTop || (body && body.scrollTop) || 0;
      scrollTop -= html.clientTop;
      var part = 1.7; // на это число разделиться высота контейнера с товарами

      var collscroll =
        $("[data-collection-infinity]").get(0).offsetTop +
        $("[data-collection-infinity]").outerHeight() / part;

      if (scrollTop > collscroll) {
        collectionInfinity();
      }
    });
  }

  // массив tempPage хранит метки страниц которые уже загрузили
  var tempPage = [];
  function collectionInfinity() {
    var _nextPage = $("[data-collection-infinity]").data("collection-infinity");
    if (_nextPage && _nextPage != "") {
      if (tempPage.indexOf(_nextPage) > -1) {
        return;
      }
      tempPage.push(_nextPage);
      $("body").addClass("body--loading");

      // грузим контент
      $.ajax({
        url: _nextPage,
        dataType: "html"
      })
        .done(function(_dom) {
          var $dom = $(_dom);
          var $next = $dom.find("[data-collection-infinity]");
          var _next = $next.data("collection-infinity");
          $("[data-collection-infinity]").append($next.html());
          $("[data-collection-infinity]")
            .data("collection-infinity", _next)
            .attr("data-collection-infinity", _next);

          $("[data-product-id]").each(function(index, el) {
            Products.initInstance($(el));
          });
        })
        .always(function() {
          $("body").removeClass("body--loading");
        });
    }
  }
});

/**
 * COMPARE_PRODUCT
 */
$(document).ready(function() {
  var _CompareProducts = new CompareProducts({
    counterTemplate: "(%c%)", // regexp %c%
    counterTemplateEmpty: null, // regexp %c%
    buttonNotAddedText: null, // текст не активной кнопки
    buttonAddedText: null, // текст активной кнопки
    titles: {
      added: "Добавлен в сравнение",
      notAdded: "В сравнение"
    },
    onAdd: function(data) {
      alertify.success("Товар добавлен в сравнение");
    },
    onRemove: function(data) {
      alertify.message("Товар удален из сравнения");
    },
    onUpdate: function(data) {
      // обновление
    },
    onInit: function(data) {
      // инициализация
    },
    onOverload: function(data) {
      alertify.warning(
        "Достигнуто максимальное количество сравниваемых товаров - " +
          data.maxItems
      );
    }
  });
});

/**
 * COMPARES_BODY
 */
$(function() {
  var $compareCount = $(".js-compare-amount");
  var $compareTable = $(".js-compare-table");

  var compareWrapper = "#js-compare-wrapper";
  var compareInner = "#js-compare-inner";
  var compareUrl = document.location.href;

  EventBus.subscribe("before:insales:compares", function() {
    if (Site.template == "compare") {
      $('<div class="preloader is-white is-32"></div>')
        .prependTo($(compareWrapper))
        .fadeIn("fast");
    }
  });

  EventBus.subscribe("init:insales:compares", function(data) {
    for (i = 0; i < data.products.length; i++) {
      $('[data-compare="' + data.products[i].id + '"] .compare-add').addClass(
        "active"
      );
      $('[data-comp-id="' + data.products[i].id + '"]').removeClass("hide");
    }
    $compareCount.html(data.products.length);
  });

  EventBus.subscribe("remove_item:insales:compares", function(data) {
    if (Site.template == "compare") {
      $("[data-compared-id=" + data.action.item + "]").fadeOut(300, function() {
        $(this).remove();
      });
    }
  });

  EventBus.subscribe("update_items:insales:compares", function(data) {
    for (i = 0; i < data.products.length; i++) {
      $('[data-comp-id="' + data.products[i].id + '"]').removeClass("hide");
    }

    if (data.products.length == 0) {
      $(".compare-toolbar").fadeOut("slow");
      $(".table-compare")
        .fadeOut("slow")
        .html(
          '<div class="notice notice-info text-center">Список сравнения пуст</div>'
        )
        .fadeIn("slow");
    } else {
      $(compareWrapper).load(compareWrapper + " " + compareInner, function() {
        if (!$.cookie("compare-view") && $(".product-title").length > 1) {
          $(sameRows).hide();
          $(compareViewToggler).addClass("active");
        }
      });
    }

    $(".preloader").fadeOut("fast", function() {
      $(this).remove();
    });
  });

  /**
   * COMPARE VIEW
   * Настройка переключалки видимости блоков
   * @type {string}
   */
  var compareViewToggler = ".js-same-toggle";
  var sameRows = ".same-row";

  if (!$.cookie("compare-view") && $(".product-title").length > 1) {
    $(sameRows).hide();
    $(compareViewToggler).addClass("active");
  }

  $(document).on("click", compareViewToggler, function(e) {
    e.preventDefault();

    $(compareViewToggler).toggleClass("active");
    $(sameRows).toggle();

    if (!$(this).hasClass("active")) {
      $.cookie("compare-view", "true");
    } else {
      $.removeCookie("compare-view");
    }
  });
});

/**
 * DECLINATION
 */
/**
 * Склонение слов
 * @param  {number} _day  число
 * @param  {array} titles массив слов
 * @return {string}       склонение
 *
 * declinationText(2, ['человек', 'человека', 'человек'])
 * => 'человека'
 */
var declinationText = function(_day, titles) {
  var day = Math.round(_day);
  var _titles = ["товар", "товара", "товаров"];
  if (titles) {
    _titles = titles;
  }
  var cases = [2, 0, 1, 1, 1, 2];
  return _titles[
    day % 100 > 4 && day % 100 < 20 ? 2 : cases[day % 10 < 5 ? day % 10 : 5]
  ];
};

/**
 * FAVORITE
 */
var Favorite = {};
$(document).ready(function() {
  window.Favorite = new Favorites({
    counterTemplate: "%c%",
    //buttonNotAddedText: 'Добавить в избранное',
    //buttonAddedText: 'Удалить из избранного',
    onAdd: function() {
      alertify.success("Товар добавлен в избранное");
    },
    onRemove: function() {
      alertify.error("Товар удален из избранного");
    },
    onUpdate: function(data) {
      var isFavoritePage = $(".js-favorite").length > 0;
      if (isFavoritePage) {
        // Рендер списка
        $(".js-favorite").html(Template.render(data, "favorite"));

        // инициализация инстансов нужна после динамического добавления товаров
        Products.getList(_.map(data.products, "id"));
        Favorite.checkFavoritesProducts();
      }
    }
  });
});

$(document).ready(function() {
  if (window.innerWidth  <= 768){
    if ($('.hidden-breadcrumbs').hasClass("js-hidden-bread")){

      $('.breadcrumb-item').each(function(index){
        if ((index > 2) && (index != $(".breadcrumb-item").size() - 1))
        {
          $(this).not('.button-breadcrumb').addClass("hidden");
        }
      })
      $('.js-hidden-bread').click(function(){
        $('.breadcrumb-item').removeClass("hidden");
        $('.js-hidden-bread').parent().addClass("hidden");
      })
    }
  }
});

/**
 * FIXED_HEADER
 */
$(document).ready(function() {
  var fixed_header = new DetectiveScroll({
    trigger: {
      el: $(".fixed_header"),
      scroll: $(".main-header").outerHeight()
    }
  });
});

/**
 * HITS
 */
$(document).ready(function() {
  var hitsSlider = InitSwiper($(".js-hits .js-products-slider"), {
    autoLength: true,
    loop: true,
    minCartWidth: 270,
    spaceBetween: 30,
    autoResponsive: false
  });

  $(".js-hits").dataTabs({
    onInit: function() {
      setTimeout(function() {
        $.each(hitsSlider, function(index, el) {
          el.update();
        });
      }, 100);
    },
    onTab: function() {
      $.each(hitsSlider, function(index, el) {
        el.update();
      });
    }
  });
});

/**
 * INSTAGRAM
 */
$(document).ready(function() {
  if ($(".js-instagram").length) {
    // Получаем фотографии из API
    var myInstagram = new InstagramPhotos({
      user_id: 5720831737,
      access_token: "5720831737.1677ed0.75c5924295bb49eaa35c62372aabfd64",
      countPhoto: 20,
      // filterImages: function (image){
      //   return image.likes.count > 0
      // },
      done: function(photos) {
        console.log(photos);
        $(".js-instagram .swiper-container").html(
          templateLodashRender({ photos: photos }, "insta-footer")
        );

        setTimeout(function() {
          instaSlider();
        }, 100);
      },
      fail: function(error) {
        if (error.meta) {
          console.warn(error.meta.error_message);
        }
      }
    });
  }

  function instaSlider() {
    var instagramSlider = InitSwiper(".js-instagram", {
      autoLength: true,
      minCartWidth: 300,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false
      },
      speed: 600,
      setWrapperSize: true,
      paginationClickable: true,
      loop: true,
      preventClicks: true,
      controlBy: "container",
      spaceBetween: 0
    });
  }
});

/**
 * MOBILE_MENU
 */
$(document).ready(function() {
  $(document).on("click", "[data-open-mobile]", function(event) {
    event.preventDefault();
    var target =
      '[data-target-mobile-menu="' + $(this).data("open-mobile") + '"]';
    alertify.panel({
      target: target,
      position: "left",
      onOpen: function() {
        $("body").addClass("open-collection-filter");
        $("body").addClass("open-mobile-menu");
        $(".mobile_menu-item.level-1[data-tabs-container]").dataTabs({
          state: "accordion"
        });
      },
      onclose: function() {
        $("body").removeClass("open-collection-filter");
        $("body").removeClass("open-mobile-menu");
      }
    });
  });
});

/**
 * MODALS
 */
$(document).ready(function() {
  $.fancybox.defaults.animationEffect = "zoom-in-out";

  $(document).on("afterShow.fb", function(e, instance, slide) {
    if($(instance.$trigger).length && typeof $(instance.$trigger).attr('id') == 'string' && $(instance.$trigger).attr('id').indexOf('image_gallery_') > -1){
        $('.js-product-gallery-main').get(0).swiper.slideTo(instance.currIndex);
      }
    if (MagicZoom) {
      $(".mz-zoom-window").remove();
      MagicZoom.refresh();
    }
  });
  $(document).on("click", ".added-close", function(event) {
    event.preventDefault();
    $.fancybox.close();
  });

  $(document).on("click", ".js-modal", function(event) {
    event.preventDefault();

    $.fancybox.open({
      src: $(this).attr("href"), // Source of the content
      type: "inline"
    });
  });

  $(document).on("click", "[data-open-mobile-menu]", function(event) {
    event.preventDefault();
    alertify.panel({
      target: ".mobile_menu",
      position: "left"
    });
  });

  $(".js-feedback").InSalesFeedback({
    require: ["phone"],
    // фразы ошибок под инпутом
    errorMessages: {
      from: Site.messages.t_errorMessages_from,
      phone: Site.messages.t_errorMessages_phone,
      name: Site.messages.t_errorMessages_name,
      subject: Site.messages.t_errorMessages_subject,
      agree: Site.messages.t_errorMessages_agree,
      content: Site.messages.t_errorMessages_content
    },
    // фразы блоков data-feedback-success/data-feedback-error
    messages: {
      send_from: Site.messages.feedback_sent,
      product: Site.messages.label_product,
      sku: Site.messages.label_article,
      default_value: Site.messages.feedback_name,
      success: Site.messages.t_errorMessages_success,
      fail: Site.messages.t_errorMessages_fail,
      error: Site.messages.t_errorMessages_error
    },
    useAgree: true,
    showMessageAgree: true,
    onError: function(data) {
      // Ошибка валидации
      console.log(data);
    },
    onSuccess: function(data) {
      // сообщение успешно отправлено
      setTimeout(function() {
        $.fancybox.close();
      }, 5000);
    },
    onFail: function(data) {
      // Ошибка при отправке сообщения
      console.log(data);
    }
  });

  $(".js-feedback-page").InSalesFeedback({
    // фразы ошибок под инпутом
    errorMessages: {
      from: Site.messages.t_errorMessages_from,
      phone: Site.messages.t_errorMessages_phone,
      name: Site.messages.t_errorMessages_name,
      subject: Site.messages.t_errorMessages_subject,
      agree: Site.messages.t_errorMessages_agree,
      content: Site.messages.t_errorMessages_content
    },
    // фразы блоков data-feedback-success/data-feedback-error
    messages: {
      send_from: Site.messages.feedback_sent,
      product: Site.messages.label_product,
      sku: Site.messages.label_article,
      default_value: Site.messages.feedback_name,
      success: Site.messages.t_errorMessages_success,
      fail: Site.messages.t_errorMessages_fail,
      error: Site.messages.t_errorMessages_error
    },
    require: ["from", "content"],
    useAgree: true,
    useDefaultContent: false,
    showMessageAgree: true,
    onError: function(data) {
      // Ошибка валидации
      console.log(data);
    },
    onSuccess: function(data) {
      // сообщение успешно отправлено
      setTimeout(function() {
        $.fancybox.close();
      }, 5000);
    },
    onFail: function(data) {
      // Ошибка при отправке сообщения
      console.log(data);
    }
  });

  // Фикс для заказа в один клик
  $(document).on("click", "[data-quick-checkout]", function(event) {
    $.fancybox.close();
  });
});

/**
 * PRODUCT_INFO
 */

// document.addEventListener('DOMContentLoaded', function() {
//   window.addEventListener('load', function() {
//     const dolyameButton = document.querySelector('.digi-dolyame-button--wrapper');
//     const yaSplit = document.querySelector('.ya-split');

//     if (dolyameButton && yaSplit) {
//       yaSplit.parentNode.insertBefore(dolyameButton, yaSplit.nextSibling);
//     } else {
//       console.warn('Один из элементов не найден: .dolyame-button или .ya-split');
//     }
//   });
// });

// Vladislav K. SOHOGIRLS | Avoid dolyame & ya-split init when it's unavailable
document.addEventListener('DOMContentLoaded', function () {
  window.addEventListener('load', function () {
    const dolyameButton =
      document.querySelector('.digi-dolyame-button--wrapper') ||
      document.querySelector('.dolyame-button');

    const yaSplit = document.querySelector('.ya-split');

    if (dolyameButton && yaSplit && yaSplit.parentNode) {
      yaSplit.parentNode.insertBefore(dolyameButton, yaSplit.nextSibling);
    }
  });
});


$(document).ready(function() {
  var optionVariant = $('[data-option-variant]').html();

  Products.setConfig({
    initOption: true,
    filtered: false,
    showVariants: true,
    useMax: accountConfigData.forbid_order_over_existing,
    decimal: {
      // мм
      mmt: 0,
      // см
      cmt: 0,
      // дм
      dmt: 0,
      // м
      mtr: 3,
      // км
      kmt: 3,
      // дюйм
      inh: 1,
      // фут
      fot: 3,
      // ярд
      yrd: 3,
      // м2
      mtk: 3,
      // дм2
      dmk: 0,
      // мл
      mlt: 0,
      // см3
      cmq: 0,
      // л
      ltr: 3,
      // дм3
      dmq: 3,
      // м3
      mtq: 3,
      // г
      grm: 0,
      // кг
      kgm: 3,
      // т
      tne: 2,
      // час
      hur: 0,
      // боб??
      nbb: 0,
      // лист
      lef: 0,
      // набор
      set: 0,
      // пар
      npr: 0,
      // рул
      npl: 0,
      // упак
      nmp: 0,
      // дюжина упак
      dzp: 0,
      // 100 упак
      cnp: 0,
      // шт
      pce: 0,
      // 100 шт
      cen: 0,
      // тыс. шт
      mil: 0,
      // ящ
      box: 0,
      // секц
      sct: 0,
      // флак
      btl: 0,
      // пог.м
      lmt: 3
    },
    fileUrl: typeof fileUrl == "undefined" ? {} : fileUrl,
    options: {
      //'Цвет': 'option-image',
      default: optionVariant
    }
  });
});

function updateProduct(){
  window.myVariants = new VariantsModifier({
    updateVariant: function(data, $form) {
      if (!data.available) {
         $($form).find('[data-item-add]').prop('disabled', true)
         $($form).find('[data-quick-checkout]').prop('disabled', true)
         $($form).find('[data-block-manage]').hide();
      }else{
        $($form).find('[data-item-add]').prop('disabled', false)
        $($form).find('[data-quick-checkout]').prop('disabled', false)
         $($form).find('[data-block-manage]').show();

      }

      $($form).find('.product-buy').addClass('is-active');
      
      var dataPrice = data.price * 1;
      var dataOldPrice = data.old_price * 1;
      
      if(dataPrice >= dataOldPrice){
        console.log($('[data-product-old-price]').html(''));
      } 
    },
    selectors: {
      oldPrice: "[data-product-old-price]",
      price: "[data-product-price]",
      sku: "[data-product-sku]",
      quantity: "[data-quantity-message]",
      available: "[data-product-available]"
    },
    templates: {
      price: "%s%",
      oldPrice: "%s%",
      emptyOldPrice: "",
      sku: Site.messages.js_label_article + " %s%",
      emptySku: "",
      available: Site.messages.js_available,
      notAvailable: Site.messages.js_notAvailable,
      quantityEnds: Site.messages.js_quantityEnds,
      quantityAlot: Site.messages.js_quantityAlot,
      quantityNotAvailable: Site.messages.js_quantityNotAvailable
    },
    productGallery: null, // Слайдер с изображениями товара
    quantityEnds: 10, // граница между заканчивается и много
    initVariantImage: true, // Выбор слайда при инициализации?
    updateVariantFromSlider: false, // Обновлять вариант при перелистывании слайдов
    useToggleOldPrice: true, // использовать show/hide на old price?
    useToggleSku: true, // использовать show/hide на sku?
    checkQuantityVariant: true, // проверять остаток варианта? Иначе продукта.
    quantityNull: "quantityAlot" // Если кол-во не заполнено quantityEnds/quantityAlot/quantityNotAvailable
  });

}

/**
 * PRODUCT_TABS
 */
function updateTabs(){
  $(".js-tabs").dataTabs({
    state: "tab", // роль плагина tab/accordion
    event: "click",
    activeIndex: 1, // активный элемент
    speedSwitching: 5000, // скорость авто переключения
    useToggle: false, // Скрытие активных вкладок
    autoSwitching: false, // авто переключение
    hideOnClosest: false, // hide on closest
    hideOnMouseout: false, // hide on Mouseout
    prevent: true, // preventDefault
    debug: false, // дебагер
    useHash: true, // использовать window.location.hash
    useJqMethods: true, // использовать jq методы анимаций?
    loop: false, // замкнуть цикл при переключении?
    initOpenTab: true, // инициализировать активный таб?
    pauseVideoAudio: true, // ставить на паузу аудио и видео при переключении табов?
    mouseoutTimeOut: false, // таймаут после снятия курсора
    jqMethodOpenSpeed: 300, // скорость открытия табы
    jqMethodOpen: "fadeIn", // jq метод открытия табы
    jqMethodCloseSpeed: 0, // скорость закрытия табы
    jqMethodClose: "hide", // jq метод закрытия табы
    onInit: function() {}, // плагин инициализировался (onInit)
    onTab: function() {}, // переключили таб (self)
    onMouseover: function() {}, // навели на блок табов (event, self)
    onMouseout: function() {} // убрали курсор с блока табов (event, self)
  });
}

$(document).ready(function(){
  updateProduct();
  updateTabs();
});


/**
 * PRODUCT-GALLERY
 */

$(document).ready(function() {
  var $galleryThumbs = ".gallery-wrapper .js-gallery-thumbs";
  var $galleryMain = ".gallery-wrapper .js-product-gallery-main";
  var index = $($galleryMain).find('[href="'+$($galleryMain).data('first-image')+'"]').parent().index();
  galleryInit($galleryThumbs, $galleryMain, index);
});

function galleryInit(galleryThumbs, galleryMain, initialSlide) {
  var $galleryThumbs = $(galleryThumbs);
  var $galleryMain = $(galleryMain);
  var initialSlide = initialSlide || 0;

  var galleryThumbsSlider = new Swiper(galleryThumbs, {
    loopedSlides: $(galleryThumbs + " .swiper-wrapper .swiper-slide").length,
    spaceBetween: 10,
    navigation: {
      nextEl: ".swiper-button-next.is-thumb",
      prevEl: ".swiper-button-prev.is-thumb"
    },
    speed: 200,
    loop: false,
    slidesPerView: 4,
    touchRatio: 0.2,
    initialSlide: initialSlide,
    slideToClickedSlide: false
  });

  var galleryTop = new Swiper(galleryMain, {
    loopedSlides: $(galleryMain + " .swiper-wrapper .swiper-slide").length,
    navigation: {
      nextEl: ".swiper-button-next.is-gallery",
      prevEl: ".swiper-button-prev.is-gallery"
    },
    speed: 300,
    loop: false,
    initialSlide: initialSlide,
    spaceBetween: 0,
    autoHeight: false,
    autoHeight: true
  });

  galleryTop.on("transitionEnd", function(e) {
    $(".js-gallery-trigger").removeClass("is-active");
    $(".js-gallery-trigger")
      .eq(galleryTop.activeIndex)
      .addClass("is-active");
    if ($galleryThumbs[0] && $galleryThumbs[0].swiper)
      $galleryThumbs[0].swiper.slideTo(galleryTop.activeIndex);
  });

  galleryTop.params.control = galleryThumbsSlider;
  galleryThumbsSlider.params.control = galleryTop;

  $galleryThumbs.find(".js-gallery-trigger:first").addClass("is-active");
  $(document).on("click", galleryThumbs + " .js-gallery-trigger", function(
    event
  ) {
    event.preventDefault();
    var index = $(this).index();
    if ($galleryMain[0] && $galleryMain[0].swiper) {
      $galleryMain[0].swiper.slideTo(index);
    }
  });
}

/**
 * PRODUCTS_SLIDER
 */
$(document).ready(function() {
  InitSwiper($(".js-products-slider").not(".products-is-hits"), {
    roundLengths: true,
    autoLength: true, // автоматически выставить кол-во слайдов исходя из минимальной ширины карточки
    minCartWidth: 280, // Минимальная ширина карточки
    autoResponsive: false, // Автоматически расчитать респонсив для слайдера
    slidesPerView: 4,
    freeMode: false,

    breakpoints: {
      1200: {
        slidesPerView: 3
      },
      768: {
        slidesPerView: 2
      },
      480: {
        slidesPerView: 1
      }
    }
  });
});

function generateUUID() {
  var d = new Date().getTime();
  var uuid = "xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx".replace(/[xy]/g, function(c) {
    var r = ((d + Math.random() * 16) % 16) | 0;
    d = Math.floor(d / 16);
    return (c == "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
  return uuid;
}

/**
 * PROMO
 */
$(document).ready(function() {
  if(Site.messages.promo_autoplay == ''){
    var range_autoplay = '100000000';
  } else{
    var range_autoplay = Site.messages.promo_autoplay;
  }

  var sliders = InitSwiper($(".promo-slider"), {
    autoHeight: true,
    pagination: {
      el: '.promo-slider-pagination',
      type: 'bullets',
    },
      
    autoplay: {
      delay: range_autoplay
    }
  });
});

/**
 * QUICK_VIEW
 */
$(document).ready(function() {
  $(document).on("click", "[data-quick-view]", function(event) {
    event.preventDefault();
    var _id = $(this).data("quick-view");
    Products.get(_id).done(function(product) {
      $(".js-quick_view").html(
        templateLodashRender(convertProperties(product), "quick_view")
      );

      Products.initInstance($(".js-quick_view [data-product-id]"));
      Favorite.checkFavoritesProducts();
      var $galleryThumbs = ".quick_view .js-gallery-thumbs";
      var $galleryMain = ".quick_view .js-product-gallery-main";

      MagicZoom.refresh();

      $.fancybox.open({
        src: "#quick-view", // Source of the content
        type: "inline"
      });

      galleryInit($galleryThumbs, $galleryMain);
    });
  });
});

var convertProperties = function(_product) {
  _product.parameters = {};
  _product.sale = null;

  // Пермалинк параметра: массив характеристик
  $.each(_product.properties, function(index, property) {
    $.each(_product.characteristics, function(index, characteristic) {
      if (property.id === characteristic.property_id) {
        setParam(_product.parameters, property.permalink, property);
        setParam(
          _product.parameters[property.permalink],
          "characteristics",
          []
        );

        var uniq = true;
        $.each(
          _product.parameters[property.permalink].characteristics,
          function(index, cha) {
            if (cha.id == characteristic.id) {
              uniq = false;
            }
          }
        );
        if (uniq) {
          _product.parameters[property.permalink].characteristics.push(
            characteristic
          );
        }
      }
    });
  });

  // Скидка в процентах
  if (_product.variants) {
    $.each(_product.variants, function(index, variant) {
      if (variant.old_price) {
        var _merge = Math.round(
          (parseInt(variant.old_price) - parseInt(variant.price)) /
            parseInt(variant.old_price) *
            100,
          0
        );
        if (_merge < 100) {
          _product.sale = _merge;
        }
      }
    });
  }

  function setParam(obj, name, value) {
    obj[name] || (obj[name] = value);
  }

  return _product;
};

/**
 * RECENTLYVIEW
 */
$(document).ready(function() {
  var $recently_view = $(".js-recently_view");
  if ($recently_view.length > 0) {
    var myRecentlyView = new RecentlyView({
      success: function(_products) {
        if (_.size(_products) > 0) {
          var _templateRecentlyView = _.template(
            $('[data-template-id="recently_view"]').html()
          );
          $recently_view.html(_templateRecentlyView({ products: _products }));

          InitSwiper(".js-recently-slider", {
            autoLength: true,
            minCartWidth: 300,
            //maxBreakpoint: 1920,
            autoResponsive: false
          });

          // Инициализация data-product-id
          Products.getList(_.map(_products, "id"));
        }
      }
    });
  }
});

/**
 * SCRIPTS
 */
$(document).ready(function() {
  $("body").addClass("dom-ready");

  $(window).on("load", function(event) {
    $("body").addClass("window-load");
  });

  var elements = $(".sticky");
  Stickyfill.add(elements);
});

/**
 * SCROLL_TOP
 */
$(document).ready(function() {
  var scroll_top = new DetectiveScroll({
    trigger: {
      el: $(".js-scroll_top"),
      scroll: $(window).height() / 3
    }
  });

  $(document).on("click", ".js-scroll_top", function(event) {
    event.preventDefault();
    window.scroll({ top: 0, left: 0, behavior: "smooth" });
  });
});

/**
 * HELP
 */
function deleteAllCookies() {
  var cookies = document.cookie.split(";");
  for (var i = 0; i < cookies.length; i++) {
    var spcook = cookies[i].split("=");
    deleteCookie(spcook[0]);
  }
  function deleteCookie(cookiename) {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    var expires = ";expires=" + d;
    var name = cookiename;
    //alert(name);
    var value = "";
    document.cookie = name + "=" + value + expires + "; path=/acc/html";
  }
  window.location = ""; // TO REFRESH THE PAGE
}

$(document).ready(function() {
  $(document).on("click", "[data-clear-cookies]", function(event) {
    event.preventDefault();
    deleteAllCookies();

    alertify.success("Куки очищены", 4);
  });
  $(document).on("click", "[data-clear-localforage]", function(event) {
    event.preventDefault();
    localforage.clear();

    alertify.success("localforage очищен", 4);
    window.location = ""; // TO REFRESH THE PAGE
  });
  $(document).on("click", "[data-clear-cart]", function(event) {
    event.preventDefault();
    Cart.clear();

    setTimeout(function() {
      alertify.success("Корзина очищена", 4);
      window.location = ""; // TO REFRESH THE PAGE
    }, 3000);
  });
});

/**
 * STYLE_GUIDE
 */
$(document).ready(function() {
  $(".js-style_tabs").dataTabs({
    state: "accordion"
  });
  $("[data-alert-success]").click(function(event) {
    alertify.success("Товар добавлен в корзину", 10);
  });
  $("[data-alert-error]").click(function(event) {
    alertify.error("Ошибка при отправке формы", 10);
  });
  $("[data-alert-warning]").click(function(event) {
    alertify.warning("Товар удален", 10);
  });
  $("[data-alert-message]").click(function(event) {
    alertify.message("Все поля обязательны для заполнения", 10);
  });

  $(".js-fav-style").click(function(event) {
    event.preventDefault();

    $(this).toggleClass("not-added is-added");
  });
});

/**
 * TEMPLATE
 */
/**
 * Получение шаблона Lodash на основе данных
 * @param  {all} content       Данные для шаблона
 * @param  {string} templateId id из аттрибута data-template-id
 * @return {html}
 */
function templateLodashRender(content, templateId) {
  var templateContent = $('[data-template-id="' + templateId + '"]').html();
  var renderContent = _.template(templateContent);

  return renderContent(content);
}


function getStiker(name, characteristics) {
  var labels_list = "";
  _.forEach(characteristics, function(characteristic) {
    if (
      characteristic.permalink == name ||
      (characteristic.property
        ? characteristic.property.permalink == name
        : false)
    ) {
      labels_list += '<div class="stiker stiker-';
      labels_list += characteristic.permalink;
      labels_list += '"><span>';
      labels_list += characteristic.title;
      labels_list += "</span></div>";
    }
  });

  return labels_list;
}

$(document).ready(function(){
  var indexReviews = InitSwiper($(".js-index-reviews"), {
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev',
    },
    autoHeight: true
  });

  $('[data-show-img]').each(function(){
    var dataUrl = $(this).attr('data-show-img');
    var dataTitle = $(this).attr('data-prod-title');

    $(this).append('<img class="transition hide-sm" src="' + dataUrl + '" alt="' + dataTitle + '" />');
  });

  $('[data-checkbox-change] input[type="checkbox"]').on('change', function(){
    var form = $(this).parents('form:first');
    var inpGroup = $(this).parents('.filter-item:first');

    var f = form.offset().top;
    var i = inpGroup.offset().top;
    var r = i - f;

    $.ajax({
      type: 'GET',
      dataType: 'json',
      url: form.attr('action') + '.json',
      data: form.serialize(),
      success: function(data){
        $('[data-show-result]').html(data.count);
        $('[data-show-products]').css({
          'display' : 'block',
          'top' : r + 'px'
        });
      }

    });
  });

});

function dynamicBasket(){
  function basketPreloadStart(){ $('.cart-popup').addClass('preload'); }
  function basketPreloadEnd(){ $('.cart-popup').removeClass('preload'); }

  $('.js-basket').on('click', function(e){
    e.preventDefault();
  });

  EventBus.subscribe("update_items:insales:cart", function(cart) {
    $(".dynamic_basket").html(templateLodashRender(cart, 'dynamic_basket'));
    InSalesUI.initAjaxInstance($(".js-dynamic_basket"));
    $.ajax('/front_api/cart.json')
      .done(updateDiscount);
  });

  function doneCoupon(){
    var coup = $('[data-item-coupon]').val();
    if(coup == ''){
      var coup = ' ';
    }

    Cart.setCoupon({
      coupon: coup
    });
  }

  $(document).on('keydown', '[data-item-coupon]', function(){
    $(document).find('[data-coupon-submit]').css('display', 'inline-block');
  });

  $(document).on('click', '[data-coupon-submit]', function(e){
    e.preventDefault();

    doneCoupon();
    $(this).css('display', 'none');
  });

}

function customPopup(){
  function openCustomPopup(customEvent){
    $(document).find('[custom-popup-modal="' + customEvent + '"]').addClass('opened');
    $(document).find('[custom-popup-link="' + customEvent + '"]').addClass('active');
    $(document).find('[custom-popup-bg="' + customEvent + '"]').addClass('active');
  }
  function closeCustomPopup(customEvent){
    $(document).find('[custom-popup-modal="' + customEvent + '"]').removeClass('opened');
    $(document).find('[custom-popup-link="' + customEvent + '"]').removeClass('active');
    $(document).find('[custom-popup-bg="' + customEvent + '"]').removeClass('active');
  }

  $(document).on('click', '[custom-popup-link]', function(e){
    e.preventDefault();
    var thisEl = $(this);
    var customEvent = thisEl.attr('custom-popup-link');

    if(thisEl.hasClass('active')){
      closeCustomPopup(customEvent);
    } else{
      openCustomPopup(customEvent);
    }
  });

  $(document).on('click', '[custom-popup-close]', function(e){
    e.preventDefault();
    var thisEl = $(this);
    var customEvent = thisEl.attr('custom-popup-close');

    closeCustomPopup(customEvent);
  });

  $(document).on('click', '[custom-popup-bg]', function(e){
    e.preventDefault();
    var thisEl = $(this);
    var customEvent = thisEl.attr('custom-popup-bg');

    closeCustomPopup(customEvent);
  });
}

function collectionCount(){
  $('[name="page_size"]').each(function(){
    var thisEl = $(this);

    if(window.location.search != ''){
      var search = window.location.search;
      var res = 'page_size='
      var result = search.match(res);

      if(!result){
        thisEl.val($('.js-show-page-size').html());
      }
    } else{
      thisEl.val($('.js-show-page-size').html());
    }
  });
}

function flattenMenu(){
  $('.js-flatten-open').on('click', function(){
    var thisEl = $(this).parents('li:first');

    if(thisEl.hasClass('active')){
      thisEl.next('ul:first').css('display', 'none');
      thisEl.removeClass('active');
    } else{
      thisEl.next('ul:first').css('display', 'block');
      thisEl.addClass('active');
    }
  });
}

function customAccordeon(){
  $('.js-accordeon').on('click', function(e){
    e.preventDefault();

    var thisEl = $(this);
    var dataHref = thisEl.attr('href');
    $('[data-href="' + dataHref + '"]').toggleClass('hide');
  });
}

$(document).ready(function(){
  dynamicBasket();
  customPopup();
  collectionCount();
  flattenMenu();
  customAccordeon();
});


document.addEventListener('DOMContentLoaded', () => {
  const accordions = () => {
    if (document.querySelector('[data-accordion-btn]')) {
      const items = document.querySelectorAll("[data-accordion-btn]");

      function toggleAccordion() {
        const itemToggle = this.getAttribute('aria-expanded');
        
        for (i = 0; i < items.length; i++) {
          items[i].setAttribute('aria-expanded', 'false');
        }
        
        if (itemToggle == 'false') {
          this.setAttribute('aria-expanded', 'true');
        }
      }

      items.forEach(item => item.addEventListener('click', toggleAccordion));

    }
  }
  accordions()
})


document.addEventListener("DOMContentLoaded", () => {
    if (document.querySelector(".product-warehouses__item")) {
      const shopInfo = (shopTitle) => {
        if (!document.querySelector(`[data-stock-name="${shopTitle}"]`)) {
            return;
        }

        const shopBlock = document.querySelector(`[data-stock-name="${shopTitle}"]`);

        return `
        <div class="product-warehouses__item__info">
            <div class="product-warehouses__item__shop">
                <span class="product-warehouses__item__title">${shopBlock.dataset.stockShop}</span>
                <span class="product-warehouses__item__address">${shopBlock.dataset.stockAddress}</span>
            </div>
            <div class="product-warehouses__item__contacts">
                <a href="${shopBlock.dataset.stockWa}" class="product-warehouses__item__contact">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M16 31C23.732 31 30 24.732 30 17C30 9.26801 23.732 3 16 3C8.26801 3 2 9.26801 2 17C2 19.5109 2.661 21.8674 3.81847 23.905L2 31L9.31486 29.3038C11.3014 30.3854 13.5789 31 16 31ZM16 28.8462C22.5425 28.8462 27.8462 23.5425 27.8462 17C27.8462 10.4576 22.5425 5.15385 16 5.15385C9.45755 5.15385 4.15385 10.4576 4.15385 17C4.15385 19.5261 4.9445 21.8675 6.29184 23.7902L5.23077 27.7692L9.27993 26.7569C11.1894 28.0746 13.5046 28.8462 16 28.8462Z" fill="#BFC8D0"/>
                    <path d="M28 16C28 22.6274 22.6274 28 16 28C13.4722 28 11.1269 27.2184 9.19266 25.8837L5.09091 26.9091L6.16576 22.8784C4.80092 20.9307 4 18.5589 4 16C4 9.37258 9.37258 4 16 4C22.6274 4 28 9.37258 28 16Z" fill="url(#paint0_linear_3337_10609)"/>
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M16 30C23.732 30 30 23.732 30 16C30 8.26801 23.732 2 16 2C8.26801 2 2 8.26801 2 16C2 18.5109 2.661 20.8674 3.81847 22.905L2 30L9.31486 28.3038C11.3014 29.3854 13.5789 30 16 30ZM16 27.8462C22.5425 27.8462 27.8462 22.5425 27.8462 16C27.8462 9.45755 22.5425 4.15385 16 4.15385C9.45755 4.15385 4.15385 9.45755 4.15385 16C4.15385 18.5261 4.9445 20.8675 6.29184 22.7902L5.23077 26.7692L9.27993 25.7569C11.1894 27.0746 13.5046 27.8462 16 27.8462Z" fill="white"/>
                    <path d="M12.5 9.49989C12.1672 8.83131 11.6565 8.8905 11.1407 8.8905C10.2188 8.8905 8.78125 9.99478 8.78125 12.05C8.78125 13.7343 9.52345 15.578 12.0244 18.3361C14.438 20.9979 17.6094 22.3748 20.2422 22.3279C22.875 22.2811 23.4167 20.0154 23.4167 19.2503C23.4167 18.9112 23.2062 18.742 23.0613 18.696C22.1641 18.2654 20.5093 17.4631 20.1328 17.3124C19.7563 17.1617 19.5597 17.3656 19.4375 17.4765C19.0961 17.8018 18.4193 18.7608 18.1875 18.9765C17.9558 19.1922 17.6103 19.083 17.4665 19.0015C16.9374 18.7892 15.5029 18.1511 14.3595 17.0426C12.9453 15.6718 12.8623 15.2001 12.5959 14.7803C12.3828 14.4444 12.5392 14.2384 12.6172 14.1483C12.9219 13.7968 13.3426 13.254 13.5313 12.9843C13.7199 12.7145 13.5702 12.305 13.4803 12.05C13.0938 10.953 12.7663 10.0347 12.5 9.49989Z" fill="white"/>
                    <defs>
                    <linearGradient id="paint0_linear_3337_10609" x1="26.5" y1="7" x2="4" y2="28" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#5BD066"/>
                    <stop offset="1" stop-color="#27B43E"/>
                    </linearGradient>
                    </defs>
                    </svg>
                </a>
                <a href="tel:${shopBlock.dataset.stockPhone}" class="product-warehouses__item__contact">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.45 22.75C16.32 22.75 15.13 22.48 13.9 21.96C12.7 21.45 11.49 20.75 10.31 19.9C9.14 19.04 8.01 18.08 6.94 17.03C5.88 15.96 4.92 14.83 4.07 13.67C3.21 12.47 2.52 11.27 2.03 10.11C1.51 8.87 1.25 7.67 1.25 6.54C1.25 5.76 1.39 5.02 1.66 4.33C1.94 3.62 2.39 2.96 3 2.39C3.77 1.63 4.65 1.25 5.59 1.25C5.98 1.25 6.38 1.34 6.72 1.5C7.11 1.68 7.44 1.95 7.68 2.31L10 5.58C10.21 5.87 10.37 6.15 10.48 6.43C10.61 6.73 10.68 7.03 10.68 7.32C10.68 7.7 10.57 8.07 10.36 8.42C10.21 8.69 9.98 8.98 9.69 9.27L9.01 9.98C9.02 10.01 9.03 10.03 9.04 10.05C9.16 10.26 9.4 10.62 9.86 11.16C10.35 11.72 10.81 12.23 11.27 12.7C11.86 13.28 12.35 13.74 12.81 14.12C13.38 14.6 13.75 14.84 13.97 14.95L13.95 15L14.68 14.28C14.99 13.97 15.29 13.74 15.58 13.59C16.13 13.25 16.83 13.19 17.53 13.48C17.79 13.59 18.07 13.74 18.37 13.95L21.69 16.31C22.06 16.56 22.33 16.88 22.49 17.26C22.64 17.64 22.71 17.99 22.71 18.34C22.71 18.82 22.6 19.3 22.39 19.75C22.18 20.2 21.92 20.59 21.59 20.95C21.02 21.58 20.4 22.03 19.68 22.32C18.99 22.6 18.24 22.75 17.45 22.75ZM5.59 2.75C5.04 2.75 4.53 2.99 4.04 3.47C3.58 3.9 3.26 4.37 3.06 4.88C2.85 5.4 2.75 5.95 2.75 6.54C2.75 7.47 2.97 8.48 3.41 9.52C3.86 10.58 4.49 11.68 5.29 12.78C6.09 13.88 7 14.95 8 15.96C9 16.95 10.08 17.87 11.19 18.68C12.27 19.47 13.38 20.11 14.48 20.57C16.19 21.3 17.79 21.47 19.11 20.92C19.62 20.71 20.07 20.39 20.48 19.93C20.71 19.68 20.89 19.41 21.04 19.09C21.16 18.84 21.22 18.58 21.22 18.32C21.22 18.16 21.19 18 21.11 17.82C21.08 17.76 21.02 17.65 20.83 17.52L17.51 15.16C17.31 15.02 17.13 14.92 16.96 14.85C16.74 14.76 16.65 14.67 16.31 14.88C16.11 14.98 15.93 15.13 15.73 15.33L14.97 16.08C14.58 16.46 13.98 16.55 13.52 16.38L13.25 16.26C12.84 16.04 12.36 15.7 11.83 15.25C11.35 14.84 10.83 14.36 10.2 13.74C9.71 13.24 9.22 12.71 8.71 12.12C8.24 11.57 7.9 11.1 7.69 10.71L7.57 10.41C7.51 10.18 7.49 10.05 7.49 9.91C7.49 9.55 7.62 9.23 7.87 8.98L8.62 8.2C8.82 8 8.97 7.81 9.07 7.64C9.15 7.51 9.18 7.4 9.18 7.3C9.18 7.22 9.15 7.1 9.1 6.98C9.03 6.82 8.92 6.64 8.78 6.45L6.46 3.17C6.36 3.03 6.24 2.93 6.09 2.86C5.93 2.79 5.76 2.75 5.59 2.75ZM13.95 15.01L13.79 15.69L14.06 14.99C14.01 14.98 13.97 14.99 13.95 15.01Z" fill="#292D32"/>
                    </svg>
                </a>
            </div>
        </div>
        `;
      }
      const setStocks = () => {
        const whsBlocks = document.querySelectorAll(".product-warehouses__item");
  
        whsBlocks.forEach((item) => {
          const itemInfo = JSON.parse(item.dataset.itemstocks);
          if (item.classList.contains('is-available')) {
            for (let key in itemInfo) {
                if(itemInfo[key] > 0) {
                    item.innerHTML += `
                      <div class='product-warehouses__item__string'>
                          ${shopInfo(key)}
                      </div>
                  `;
                  item.style.cssText = `display: none;`;
                }
              }
          } else {
            item.innerHTML += `
                      <div class='product-warehouses__item__string'>
                          Товара нет в наличии
                      </div>
                  `;
                  item.style.cssText = `display: none;`;
          }

        });
      };
      setStocks();
  
      EventBus.subscribe("update_variant:insales:product", function (data) {
        console.log(data, 'data', data.action.product[0].querySelector(".product-warehouses__item"))
        if (data.action.product[0].closest("[data-prod]")) {
  
          const whsBlocks = data.action.product[0].closest("[data-prod]").querySelectorAll(
            ".product-warehouses__item"
          );
  
          whsBlocks.forEach((item) => {
            if (item.dataset.stcoksid == data.id) {
              item.style.cssText = `display: block;`;
            } else {
              item.style.cssText = `display: none;`;
            }
          });
        }
      });
    }
  });



