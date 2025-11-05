((PLUGIN_ID: string) => {
  "use strict";
  const CONFIG = kintone.plugin.app.getConfig(PLUGIN_ID);
  console.log("GPS Checkin Plugin Config (Mobile):", CONFIG);

  // Get current position using Geolocation API
  const getCurrentPosition = (): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by this browser/device"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position),
        (error) => {
          let errorMessage = "Unable to retrieve location";
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "User denied the request for Geolocation";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = "Location information is unavailable";
              break;
            case error.TIMEOUT:
              errorMessage = "The request to get user location timed out";
              break;
          }
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  };

  // Auto-fill GPS coordinates on record creation (Mobile)
  const handleRecordCreate = async (event: any) => {
    // Only proceed if trigger is set to onCreate
    if (CONFIG.gpsTrigger !== "onCreate") {
      return event;
    }

    const { latitudeField, longitudeField } = CONFIG;

    // Check if both fields are configured
    if (!latitudeField || !longitudeField) {
      console.warn("GPS Checkin: Latitude or Longitude field not configured");
      return event;
    }

    try {
      // Get current position
      const position = await getCurrentPosition();
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      console.log("GPS Coordinates (Mobile):", { latitude, longitude });

      // Set the values in the record
      event.record[latitudeField] = {
        type: "SINGLE_LINE_TEXT",
        value: latitude.toString()
      };
      event.record[longitudeField] = {
        type: "SINGLE_LINE_TEXT",
        value: longitude.toString()
      };

      console.log("GPS coordinates auto-filled successfully (Mobile)");
    } catch (error) {
      console.error("GPS Checkin Error (Mobile):", error);
      // Show error notification to user
      alert(`GPS Error: ${(error as Error).message}`);
    }

    return event;
  };

  // Make GPS fields read-only (Mobile)
  const makeFieldsReadOnly = (event: any) => {
    const { latitudeField, longitudeField } = CONFIG;

    if (latitudeField && event.record[latitudeField]) {
      event.record[latitudeField].disabled = true;
    }
    if (longitudeField && event.record[longitudeField]) {
      event.record[longitudeField].disabled = true;
    }

    return event;
  };

  // Add Check-in button for onButton trigger (Mobile)
  const addCheckinButton = (event: any) => {
    // Only proceed if trigger is set to onButton
    if (CONFIG.gpsTrigger !== "onButton") {
      return event;
    }

    const { latitudeField, longitudeField } = CONFIG;

    // Check if both fields are configured
    if (!latitudeField || !longitudeField) {
      return event;
    }

    const headerSpace = kintone.mobile.app.getHeaderSpaceElement();
    if (!headerSpace) {
      return event;
    }

    // Create Check-in button
    const checkinButton = document.createElement("button");
    checkinButton.id = "gps-checkin-button-mobile";
    checkinButton.textContent = "Check in";
    checkinButton.className = "gps-checkin-btn-mobile";
    checkinButton.style.cssText = `
      margin: 10px;
      padding: 12px 20px;
      background-color: #3498db;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 500;
      width: calc(100% - 20px);
      display: block;
    `;

    // Handle button click
    checkinButton.addEventListener("click", async () => {
      checkinButton.disabled = true;
      checkinButton.textContent = "Getting location...";
      checkinButton.style.backgroundColor = "#95a5a6";

      try {
        const position = await getCurrentPosition();
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        console.log("GPS Coordinates (Button Mobile):", { latitude, longitude });

        // Get current record
        const record = kintone.mobile.app.record.get();

        // Update the fields
        record.record[latitudeField].value = latitude.toString();
        record.record[longitudeField].value = longitude.toString();

        // Set the updated record
        kintone.mobile.app.record.set(record);

        checkinButton.textContent = "Check in ✓";
        checkinButton.style.backgroundColor = "#27ae60";

        setTimeout(() => {
          checkinButton.textContent = "Check in";
          checkinButton.style.backgroundColor = "#3498db";
          checkinButton.disabled = false;
        }, 2000);
      } catch (error) {
        console.error("GPS Checkin Error (Button Mobile):", error);
        alert(`GPS Error: ${(error as Error).message}`);
        checkinButton.textContent = "Check in";
        checkinButton.style.backgroundColor = "#3498db";
        checkinButton.disabled = false;
      }
    });

    headerSpace.appendChild(checkinButton);

    return event;
  };

  // Register event handlers for mobile
  kintone.events.on("mobile.app.record.create.show", handleRecordCreate);
  kintone.events.on(["mobile.app.record.create.show", "mobile.app.record.edit.show", "mobile.app.record.detail.show"], makeFieldsReadOnly);
  kintone.events.on(["mobile.app.record.create.show", "mobile.app.record.edit.show"], addCheckinButton);
})(kintone.$PLUGIN_ID);
