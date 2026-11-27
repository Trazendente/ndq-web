<?php
/** NDQ presentation layer; no Elementor Pro or additional plugins required. */
if (!defined('ABSPATH')) { exit; }
add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('custom-logo', array('height' => 130, 'width' => 220, 'flex-height' => true, 'flex-width' => true));
    add_theme_support('html5', array('search-form', 'gallery', 'caption', 'style', 'script'));
    register_nav_menus(array('primary' => 'Navegación principal NDQ'));
});
add_action('wp_enqueue_scripts', function () {
    $base = get_template_directory_uri();
    wp_enqueue_style('ndq', $base . '/assets/ndq.css', array(), '0.2.0');
    wp_enqueue_script('ndq', $base . '/assets/ndq.js', array(), '0.2.0', true);
}, 30);
add_filter('body_class', function ($classes) { $classes[] = 'ndq-site'; return $classes; });
function ndq_links() {
    return array('inicio' => 'Inicio', 'servicios' => 'Servicios', 'nosotros' => 'Nosotros', 'contacto-sedes' => 'Contacto y sedes');
}
function ndq_url($slug) { return home_url('/' . ($slug === 'inicio' ? '' : $slug . '/')); }
function ndq_logo() {
    if (has_custom_logo()) { the_custom_logo(); }
    else { echo '<a href="' . esc_url(home_url('/')) . '" aria-label="Neurodesarrollo Quito, inicio"><img src="' . esc_url(get_template_directory_uri() . '/assets/images/ndq-wordmark.svg') . '" alt="Neurodesarrollo Quito"></a>'; }
}
