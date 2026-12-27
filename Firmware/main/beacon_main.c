#include <string.h>
#include "esp_err.h"
#include "esp_log.h"
#include "nvs_flash.h"
#include "nimble/nimble_port.h"
#include "nimble/nimble_port_freertos.h"
#include "host/ble_hs.h"
#include "host/util/util.h"
#include "services/gap/ble_svc_gap.h"

#define BEACON_NAME "NAV-C3-01"   /* Change to 02, 03... per board */
#define ADV_INTERVAL_MS 200

static const char *TAG = "beacon_c3";

static void start_advertising(void);

static int gap_event_cb(struct ble_gap_event *event, void *arg) {
    (void)arg;
    if (event->type == BLE_GAP_EVENT_ADV_COMPLETE) {
        start_advertising();
    }
    return 0;
}

static void start_advertising(void) {
    struct ble_hs_adv_fields fields;
    memset(&fields, 0, sizeof(fields));

    fields.flags = BLE_HS_ADV_F_DISC_GEN | BLE_HS_ADV_F_BREDR_UNSUP;
    fields.name = (const uint8_t *)BEACON_NAME;
    fields.name_len = (uint8_t)strlen(BEACON_NAME);
    fields.name_is_complete = 1;

    int rc = ble_gap_adv_fields(&fields);
    if (rc != 0) {
        ESP_LOGE(TAG, "adv fields error: %d", rc);
        return;
    }

    struct ble_gap_adv_params params;
    memset(&params, 0, sizeof(params));
    params.conn_mode = BLE_GAP_CONN_MODE_NON;
    params.disc_mode = BLE_GAP_DISC_MODE_GEN;
    params.itvl_min = BLE_GAP_ADV_ITVL_MS(ADV_INTERVAL_MS);
    params.itvl_max = BLE_GAP_ADV_ITVL_MS(ADV_INTERVAL_MS);

    rc = ble_gap_adv_start(BLE_OWN_ADDR_PUBLIC, NULL, BLE_HS_FOREVER,
                           &params, gap_event_cb, NULL);
    if (rc != 0) {
        ESP_LOGE(TAG, "adv start error: %d", rc);
    }
}

static void on_sync(void) {
    if (ble_hs_util_ensure_addr(0) != 0) {
        ESP_LOGE(TAG, "no BLE address");
        return;
    }
    start_advertising();
}

static void host_task(void *param) {
    (void)param;
    nimble_port_run();
    nimble_port_freertos_deinit();
}

void app_main(void) {
    esp_err_t ret = nvs_flash_init();
    if (ret == ESP_ERR_NVS_NO_FREE_PAGES || ret == ESP_ERR_NVS_NEW_VERSION_FOUND) {
        ESP_ERROR_CHECK(nvs_flash_erase());
        ret = nvs_flash_init();
    }
    ESP_ERROR_CHECK(ret);

    ESP_ERROR_CHECK(nimble_port_init());
    ble_svc_gap_init();
    ESP_ERROR_CHECK(ble_svc_gap_device_name_set(BEACON_NAME));

    ble_hs_cfg.sync_cb = on_sync;
    nimble_port_freertos_init(host_task);
}
