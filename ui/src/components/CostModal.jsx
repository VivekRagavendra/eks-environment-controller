import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table"
import { Skeleton } from "./ui/skeleton"
import { api } from "../lib/api"
import { DollarSign, TrendingUp } from "lucide-react"

export function CostModal({ app, isOpen, onClose }) {
  const [costData, setCostData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isOpen && app) {
      fetchCostData()
    }
  }, [isOpen, app])

  const fetchCostData = async () => {
    try {
      setLoading(true)
      setError(null)
      const appName = app.name || app.app_name || app.hostname
      const data = await api.getCost(appName)
      setCostData(data)
    } catch (err) {
      console.error('Error fetching cost data:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value || 0)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Cost Breakdown - {app?.name || app?.app_name || 'Unknown App'}
          </DialogTitle>
          <DialogDescription>
            Daily and monthly cost tracking for this application
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        )}

        {error && (
          <div className="p-4 rounded-lg bg-destructive/10 text-destructive">
            Error loading cost data: {error}
          </div>
        )}

        {!loading && !error && costData && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-lg border bg-card">
                <div className="text-sm text-muted-foreground">Daily Cost</div>
                <div className="text-2xl font-bold mt-1">
                  {formatCurrency(costData.daily_cost || costData.yesterday_cost)}
                </div>
              </div>
              <div className="p-4 rounded-lg border bg-card">
                <div className="text-sm text-muted-foreground">Month-To-Date</div>
                <div className="text-2xl font-bold mt-1">
                  {formatCurrency(costData.mtd_cost)}
                </div>
              </div>
              <div className="p-4 rounded-lg border bg-card">
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-4 w-4" />
                  Projected Monthly
                </div>
                <div className="text-2xl font-bold mt-1">
                  {formatCurrency(costData.projected_monthly_cost)}
                </div>
              </div>
            </div>

            {/* Breakdown Table */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Cost Breakdown</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Component</TableHead>
                    <TableHead className="text-right">Daily Cost</TableHead>
                    <TableHead className="text-right">MTD Cost</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">NodeGroups</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.nodegroups?.daily || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.nodegroups?.mtd || 0)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">PostgreSQL EC2</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.postgres_ec2?.daily || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.postgres_ec2?.mtd || 0)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">PostgreSQL EBS</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.postgres_ebs?.daily || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.postgres_ebs?.mtd || 0)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Neo4j EC2</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.neo4j_ec2?.daily || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.neo4j_ec2?.mtd || 0)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Neo4j EBS</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.neo4j_ebs?.daily || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.neo4j_ebs?.mtd || 0)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Network</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.network?.daily || 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.breakdown?.network?.mtd || 0)}
                    </TableCell>
                  </TableRow>
                  <TableRow className="font-bold">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.daily_cost || costData.yesterday_cost)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(costData.mtd_cost)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
