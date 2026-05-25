import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"

export function Schedules() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Application Schedules</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Schedule management coming soon. Use the Applications page to enable/disable scheduling per app.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
