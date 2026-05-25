import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"

export function Costs() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cost Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Cost overview coming soon. View individual app costs from the Applications page.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
