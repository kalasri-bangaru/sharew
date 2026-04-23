
# ShareWheels System Flowcharts

These diagrams visualize the key processes within the ShareWheels ecosystem.

## 1. Journey Posting & Road Diagnostics
This flow shows how the system verifies the road distance before a journey is published.

```mermaid
graph TD
    A[Driver Enters Route] --> B{ORS Diagnostics}
    B -- "Calculates Road Route" --> C[Verified Distance & Time]
    C --> D[Predict Fuel Cost using Mileage]
    D --> E[Driver Publishes Journey]
    E --> F[Journey Discoverable by Riders]
```

## 2. Fair-Share Settlement Flow
This describes the process at the destination.

```mermaid
flowchart TD
    Start([Journey Completes]) --> Tolls[Driver Enters Actual Tolls]
    Tolls --> Total[Total = Fuel + Tolls]
    Total --> Occupants[Count Actual Occupants]
    Occupants --> Split[Share = Total / Occupants]
    Split --> UI[Display Final Split to All Members]
```

## 3. Trip Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Scheduled: Driver Posts
    Scheduled --> Active: Driver Starts Trip
    Active --> Completed: Driver Finalizes with Tolls
    Completed --> [*]
    Scheduled --> Cancelled: Driver or Riders Withdraw
```
