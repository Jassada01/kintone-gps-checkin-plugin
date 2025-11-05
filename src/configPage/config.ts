import { Button, Spinner, Notification } from "kintone-ui-component";
import { classNames, ids } from "../common/config/constants";
import i18n from "../common/i18n/i18n";

((PLUGIN_ID: string) => {
  "use strict";
  const CONFIG = kintone.plugin.app.getConfig(PLUGIN_ID);
  console.log(CONFIG);

  // Set page title
  const titleElement = document.getElementById("config-title");
  if (titleElement) {
    titleElement.textContent = i18n.t("config.label.title");
  }

  const gpsSettingsTitleElement = document.getElementById("gps-settings-title");
  if (gpsSettingsTitleElement) {
    gpsSettingsTitleElement.textContent = i18n.t("config.label.gpsSettings");
  }

  const latitudeLabelElement = document.getElementById("latitude-label");
  if (latitudeLabelElement) {
    latitudeLabelElement.textContent = i18n.t("config.label.latitudeField");
  }

  const longitudeLabelElement = document.getElementById("longitude-label");
  if (longitudeLabelElement) {
    longitudeLabelElement.textContent = i18n.t("config.label.longitudeField");
  }

  // Set GPS trigger labels
  const gpsTriggerLabelElement = document.getElementById("gps-trigger-label");
  if (gpsTriggerLabelElement) {
    gpsTriggerLabelElement.textContent = i18n.t("config.label.gpsTrigger");
  }

  const triggerOnCreateLabelElement = document.getElementById("trigger-on-create-label");
  if (triggerOnCreateLabelElement) {
    triggerOnCreateLabelElement.textContent = i18n.t("config.label.triggerOnCreate");
  }

  const triggerOnButtonLabelElement = document.getElementById("trigger-on-button-label");
  if (triggerOnButtonLabelElement) {
    triggerOnButtonLabelElement.textContent = i18n.t("config.label.triggerOnButton");
  }

  // Set Google Maps guide labels
  const googleMapsTitleElement = document.getElementById("google-maps-title");
  if (googleMapsTitleElement) {
    googleMapsTitleElement.textContent = i18n.t("config.label.googleMapsTitle");
  }

  const googleMapsDescriptionElement = document.getElementById("google-maps-description");
  if (googleMapsDescriptionElement) {
    googleMapsDescriptionElement.textContent = i18n.t("config.label.googleMapsDescription");
  }

  const googleMapsNoteElement = document.getElementById("google-maps-note");
  if (googleMapsNoteElement) {
    googleMapsNoteElement.textContent = i18n.t("config.label.googleMapsNote");
  }

  const cancelButton = new Button({
    text: i18n.t("config.label.cancel"),
    type: "normal",
    className: classNames.cancelButton
  });

  cancelButton.addEventListener("click", () => {
    history.back();
  });

  const saveButton = new Button({
    text: i18n.t("config.label.save"),
    type: "submit",
    className: classNames.saveButton
  });

  let latitudeFieldSelect: HTMLSelectElement;
  let longitudeFieldSelect: HTMLSelectElement;

  saveButton.addEventListener("click", async () => {
    const latitudeField = latitudeFieldSelect?.value || "";
    const longitudeField = longitudeFieldSelect?.value || "";

    // Get selected GPS trigger
    const triggerOnCreateRadio = document.getElementById("trigger-on-create") as HTMLInputElement;
    const gpsTrigger = triggerOnCreateRadio?.checked ? "onCreate" : "onButton";

    const newConfig = {
      latitudeField,
      longitudeField,
      gpsTrigger
    };

    console.log("Saving config:", newConfig);
    kintone.plugin.app.setConfig(newConfig);
  });

  const settingFooter = document.getElementById(
    ids.configFooter
  ) as HTMLDivElement;
  settingFooter.appendChild(cancelButton);
  settingFooter.appendChild(saveButton);

  // Main - Fetch form fields
  const notification = new Notification({
    type: "danger"
  });
  const spinner = new Spinner();
  spinner.open();

  const fetchFormFields = async () => {
    try {
      // Get app ID using kintone.app.getId()
      const appId = kintone.app.getId();

      if (!appId) {
        throw new Error("App ID not found");
      }

      // Fetch form fields using kintone API
      const resp = await kintone.api(
        kintone.api.url("/k/v1/app/form/fields", true),
        "GET",
        { app: appId }
      );

      console.log("Form fields response:", resp);
      console.log("Properties:", resp.properties);

      setupGPSFieldSelectors(resp.properties);
    } catch (error) {
      notification.text = (error as Error).message;
      notification.open();
      console.error(error);
    } finally {
      spinner.close();
    }
  };

  const setupGPSFieldSelectors = (properties: any) => {
    // Filter SINGLE_LINE_TEXT fields
    const textFields = Object.entries(properties).filter(
      ([, field]: [string, any]) => field.type === "SINGLE_LINE_TEXT"
    );

    console.log("SINGLE_LINE_TEXT fields:", textFields);

    // Get select elements
    latitudeFieldSelect = document.getElementById(
      "latitude-field-select"
    ) as HTMLSelectElement;
    longitudeFieldSelect = document.getElementById(
      "longitude-field-select"
    ) as HTMLSelectElement;

    console.log("latitudeFieldSelect:", latitudeFieldSelect);
    console.log("longitudeFieldSelect:", longitudeFieldSelect);

    if (!latitudeFieldSelect || !longitudeFieldSelect) {
      console.error("Field select elements not found");
      console.log("Available elements:", document.querySelectorAll("select"));
      return;
    }

    // Populate both selects with options
    const populateSelect = (selectElement: HTMLSelectElement) => {
      // Add default option
      const defaultOption = document.createElement("option");
      defaultOption.value = "";
      defaultOption.textContent = i18n.t("config.label.selectField");
      selectElement.appendChild(defaultOption);

      // Add field options
      textFields.forEach(([code, field]: [string, any]) => {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = `${field.label} (${code})`;
        selectElement.appendChild(option);
      });
    };

    populateSelect(latitudeFieldSelect);
    populateSelect(longitudeFieldSelect);

    // Load saved values
    if (CONFIG.latitudeField) {
      latitudeFieldSelect.value = CONFIG.latitudeField;
    }
    if (CONFIG.longitudeField) {
      longitudeFieldSelect.value = CONFIG.longitudeField;
    }

    // Load saved GPS trigger value
    const triggerOnCreateRadio = document.getElementById("trigger-on-create") as HTMLInputElement;
    const triggerOnButtonRadio = document.getElementById("trigger-on-button") as HTMLInputElement;

    if (CONFIG.gpsTrigger === "onButton") {
      triggerOnButtonRadio.checked = true;
    } else {
      // Default to onCreate
      triggerOnCreateRadio.checked = true;
    }

    // Update Google Maps formula based on selected fields
    const updateGoogleMapsFormula = () => {
      const latValue = latitudeFieldSelect.value || "Latitude";
      const lonValue = longitudeFieldSelect.value || "Longitude";

      const googleMapsFormulaElement = document.getElementById("google-maps-formula");
      if (googleMapsFormulaElement) {
        googleMapsFormulaElement.textContent = `"https://www.google.com/maps?q="&${latValue}&","&${lonValue}`;
      }
    };

    // Add change event listeners to prevent selecting the same field
    const updateFieldOptions = () => {
      const latValue = latitudeFieldSelect.value;
      const lonValue = longitudeFieldSelect.value;

      // Update longitude select options
      Array.from(longitudeFieldSelect.options).forEach(option => {
        if (option.value && option.value === latValue) {
          option.disabled = true;
        } else {
          option.disabled = false;
        }
      });

      // Update latitude select options
      Array.from(latitudeFieldSelect.options).forEach(option => {
        if (option.value && option.value === lonValue) {
          option.disabled = true;
        } else {
          option.disabled = false;
        }
      });

      // Update Google Maps formula
      updateGoogleMapsFormula();
    };

    latitudeFieldSelect.addEventListener("change", updateFieldOptions);
    longitudeFieldSelect.addEventListener("change", updateFieldOptions);

    // Initial update
    updateFieldOptions();
  };

  fetchFormFields();
})(kintone.$PLUGIN_ID);
