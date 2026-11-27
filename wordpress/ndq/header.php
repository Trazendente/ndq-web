<?php if (!defined('ABSPATH')) { exit; } ?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head>
<body <?php body_class(); ?>><?php wp_body_open(); ?>
<a class="skip-link" href="#contenido">Ir al contenido</a>
<header><div class="site-header wrap"><div class="logo"><?php ndq_logo(); ?></div>
<nav class="nav-links" aria-label="Navegación principal">
<?php foreach (ndq_links() as $slug => $label) : ?>
<div class="nav-link"><a class="elementor-button" href="<?php echo esc_url(ndq_url($slug)); ?>" <?php if (($slug === 'inicio' && is_front_page()) || is_page($slug)) { echo 'aria-current="page"'; } ?>><?php echo esc_html($label); ?></a></div>
<?php endforeach; ?></nav>
<div><a class="elementor-button" href="https://wa.me/593987474317">Consultar por WhatsApp　↗</a></div>
</div></header>
<main id="contenido">
