import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"

export function Settings() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Settings page coming soon. Configure dashboard preferences and API settings.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
