'use client'

import { Card } from '@/components/ui/card'
import { Battery, Zap, Car } from 'lucide-react'

interface CarCardProps {
  car: {
    id: string
    brand: string
    model: string
    variant?: string
    bodyType: string
    priceMin?: string
    priceMax?: string
    rangeKm?: number
    batteryCapacityKwh?: string
    powerType?: string
    autonomousLevel?: string
    image?: string
  }
  onClick?: () => void
}

export default function CarCard({ car, onClick }: CarCardProps) {
  const priceRange = car.priceMin && car.priceMax 
    ? `${(parseFloat(car.priceMin) / 10000).toFixed(1)}-${(parseFloat(car.priceMax) / 10000).toFixed(1)}万元`
    : '价格待定'

  return (
    <Card 
      className="bg-gray-800 border-gray-700 p-4 hover:border-green-500 transition-colors cursor-pointer"
      onClick={onClick}
    >
      <div className="flex gap-4">
        {car.image && (
          <div className="w-32 h-24 flex-shrink-0 bg-gray-700 rounded overflow-hidden">
            <img 
              src={car.image} 
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-white truncate">
            {car.brand} {car.model}
            {car.variant && <span className="text-gray-400 text-sm ml-2">{car.variant}</span>}
          </h3>
          
          <div className="mt-2 space-y-1">
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Car className="w-4 h-4 text-green-400" />
              <span>{car.bodyType}</span>
              <span className="text-gray-500">|</span>
              <span className="text-green-400 font-medium">{priceRange}</span>
            </div>
            
            {car.rangeKm && (
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <Battery className="w-4 h-4 text-blue-400" />
                <span>续航 {car.rangeKm}km</span>
                {car.batteryCapacityKwh && (
                  <>
                    <span className="text-gray-500">|</span>
                    <span>{car.batteryCapacityKwh}kWh</span>
                  </>
                )}
              </div>
            )}
            
            {car.powerType && (
              <div className="flex items-center gap-2 text-sm text-gray-300">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span>{car.powerType}</span>
                {car.autonomousLevel && (
                  <>
                    <span className="text-gray-500">|</span>
                    <span>{car.autonomousLevel}</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
