import React from "react"

import { useSettings } from "../../hooks"
import { Button, Card } from "../common"

const GlobalSettings: React.FC = () => {
  const { settings, saveSettings, loading, error } = useSettings()

  if (loading) {
    return <div>Loading settings...</div>
  }

  if (error) {
    return <div className="text-red-500">Error: {error}</div>
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Global Settings</h2>

      <Card className="p-6">
        <h3 className="text-lg font-medium mb-4">Autofill Behavior</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label htmlFor="autoSubmit" className="text-sm font-medium">
              Auto Submit Forms
            </label>
            <input
              id="autoSubmit"
              type="checkbox"
              title="Enable automatic form submission after autofill"
              checked={settings.autofillBehavior.autoSubmit}
              onChange={(e) =>
                saveSettings({
                  autofillBehavior: {
                    ...settings.autofillBehavior,
                    autoSubmit: e.target.checked
                  }
                })
              }
            />
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          size="md"
          onClick={() => window.location.reload()}>
          Reset
        </Button>
        <Button
          variant="primary"
          size="md"
          onClick={() => saveSettings(settings)}>
          Save
        </Button>
      </div>
    </div>
  )
}

export default GlobalSettings
export { GlobalSettings }
