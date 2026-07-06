# Architecture Guide

## Overview

The application is built using a **Feature-First Clean Architecture** approach. This ensures that every module is self-contained and manages its own business logic, UI, and data layers, while sharing common infrastructure through a robust **Core** module.

## Module Dependency Diagram

```mermaid
graph TD
    subgraph Features
        Auth[Authentication]
        Home[Home]
        Dash[Dashboard]
        Profile[User Profile]
        Projects[Projects]
        Photo[Photo Editor]
        Design[Design Editor]
        AI[AI Module]
        Temp[Templates]
        Assets[Assets]
        Fonts[Fonts]
        Cloud[Cloud]
        Collab[Collaboration]
        Notify[Notifications]
        Settings[Settings]
        Prem[Premium]
        Pay[Payments]
        Analytics[Analytics]
    end

    subgraph Shared
        SharedComp[Shared Components]
    end

    subgraph Infrastructure
        Core[Core Module]
    end

    Features --> Shared
    Features --> Core
    Shared --> Core
```

## Folder Responsibilities

### Core Module (`src/core`)
Contains the backbone of the application. It provides utilities, network clients, configuration, and shared infrastructure used by all features.
- **Configuration & Environment**: App-wide settings and environment-specific variables.
- **Network & API**: Base clients for HTTP/gRPC requests and API definitions.
- **Dependency Injection**: Management of service registration and resolution.
- **Utilities & Extensions**: Common helper functions and language extensions.

### Feature Modules (`src/features`)
Each feature is an independent module following Clean Architecture internally:
- **Models & Entities**: Data structures and business objects.
- **Services & Repositories**: Business logic and data abstraction.
- **Controllers & State Management**: Handling UI logic and application state.
- **Widgets & Screens**: UI components specific to the feature.
- **Routes**: Feature-specific navigation definitions.
- **Tests**: Unit and widget tests for the feature.

### Shared Module (`src/shared`)
Contains reusable UI components and models that are used across multiple features but do not belong to a specific one.

## Best Practices

### Adding Future Features
1. Create a new directory in `src/features`.
2. Implement the internal sub-structure (Models, Entities, etc.).
3. Define feature-specific routes and register them in the global router.
4. Use Dependency Injection from `src/core` to access shared services.

### Debugging and Maintenance
- **Logger**: Use the centralized logger in `src/core/logger` for all tracing.
- **Error Handling**: Use the unified error handling strategy defined in `src/core/error_handling`.
- **Tests**: Every new feature must include its own set of tests in the `Tests` directory.
- **Documentation**: Keep `README.md` files updated within each module to describe local responsibilities.
