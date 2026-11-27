<?php
/** Run: wp eval-file /absolute/path/ndq-web/wordpress/import-local.php
 * Run only on a local test installation. Creates missing pages; never overwrites existing pages.
 */
if (!defined('WP_CLI') || !WP_CLI) { exit("Use WP-CLI on a local test installation.\n"); }
if (!in_array(wp_get_environment_type(), array('local', 'development'), true)) { WP_CLI::error('Este importador solo funciona con WP_ENVIRONMENT_TYPE local o development.'); }
if (!defined('ELEMENTOR_VERSION')) { WP_CLI::error('Activa Elementor gratuito antes de importar.'); }
$root = dirname(__DIR__);
$asset_dir = get_template_directory() . '/assets/images';
if (get_template() !== 'ndq') { WP_CLI::error('Activa primero el tema NDQ incluido en wordpress/ndq.'); }
if (!is_dir($asset_dir)) { wp_mkdir_p($asset_dir); }
foreach (array_merge(glob($root . '/assets/images/*.svg'), glob($root . '/assets/images/*.jpg')) as $asset) {
    if (!copy($asset, $asset_dir . '/' . basename($asset))) { WP_CLI::error('No se pudo copiar el recurso ' . basename($asset)); }
}
function ndq_resolve_import($value) {
    if (is_array($value)) { return array_map('ndq_resolve_import', $value); }
    if (!is_string($value)) { return $value; }
    if (strpos($value, 'assets/images/') === 0) { return get_template_directory_uri() . '/' . $value; }
    if (preg_match('~^/(inicio|servicios|nosotros|contacto-sedes)/(.*)$~', $value, $m)) {
        return home_url('/' . ($m[1] === 'inicio' ? '' : $m[1] . '/') . $m[2]);
    }
    return preg_replace_callback('~href="/(inicio|servicios|nosotros|contacto-sedes)/([^"]*)"~', function ($m) {
        return 'href="' . esc_url(home_url('/' . ($m[1] === 'inicio' ? '' : $m[1] . '/') . $m[2])) . '"';
    }, $value);
}
foreach (glob($root . '/elementor/pages/*.json') as $file) {
    $slug = basename($file, '.json');
    if (get_page_by_path($slug)) { WP_CLI::warning('Se conserva la página existente: ' . $slug); continue; }
    $template = json_decode(file_get_contents($file), true);
    if (!is_array($template) || !isset($template['content'])) { WP_CLI::error('Plantilla inválida: ' . $slug); }
    $id = wp_insert_post(array('post_type' => 'page', 'post_status' => 'draft', 'post_title' => str_replace('NDQ · ', '', $template['title']), 'post_name' => $slug), true);
    if (is_wp_error($id)) { WP_CLI::error($id->get_error_message()); }
    update_post_meta($id, '_elementor_edit_mode', 'builder');
    update_post_meta($id, '_elementor_template_type', 'wp-page');
    update_post_meta($id, '_elementor_version', ELEMENTOR_VERSION);
    update_post_meta($id, '_wp_page_template', 'default');
    update_post_meta($id, '_elementor_data', wp_slash(wp_json_encode(ndq_resolve_import($template['content']))));
    WP_CLI::success('Borrador creado: ' . $slug . ' (ID ' . $id . ')');
}
if (class_exists('Elementor\\Plugin')) { \Elementor\Plugin::$instance->files_manager->clear_cache(); }
WP_CLI::success('Importación terminada. Revisa los borradores en Elementor. No se publicó ninguna página.');
