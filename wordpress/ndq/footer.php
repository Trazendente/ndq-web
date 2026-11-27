<?php if (!defined('ABSPATH')) { exit; } ?>
</main><footer><div class="site-footer">
<div><div class="logo"><?php ndq_logo(); ?></div><p>Atención y orientación a familias.</p></div>
<div><h3>NDQ</h3><p><?php foreach (ndq_links() as $slug => $label) { echo '<a href="' . esc_url(ndq_url($slug)) . '">' . esc_html($label) . '</a><br>'; } ?><a href="<?php echo esc_url(ndq_url('nosotros') . '#equipo'); ?>">Equipo</a></p></div>
<div><h3>Servicios</h3><p><a href="<?php echo esc_url(ndq_url('servicios') . '#evaluaciones'); ?>">Evaluaciones</a><br><a href="<?php echo esc_url(ndq_url('servicios') . '#intervenciones'); ?>">Intervenciones</a><br><a href="<?php echo esc_url(ndq_url('contacto-sedes')); ?>">Contacto y sedes</a></p></div>
<div><h3>Hablemos por WhatsApp</h3><p class="footer-phone"><a href="https://wa.me/593987474317">098 747 4317 ↗</a></p><p><a href="mailto:info@neurodesarrolloquito.com">info@neurodesarrolloquito.com</a></p><p>Lumbisí · El Batán</p></div>
<div class="copyright"><p>© <?php echo esc_html(wp_date('Y')); ?> Neurodesarrollo Quito</p></div>
</div></footer><?php wp_footer(); ?></body></html>
