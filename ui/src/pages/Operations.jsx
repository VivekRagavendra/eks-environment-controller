import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"

export function Operations() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Operations Log</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Operations log coming soon. Track start/stop operations and their status.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
