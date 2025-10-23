# XRFlow

A platform for creating VR Tour Guide type applications using Unity.

## Components

- UnityPipelineServer — Backend API (ASP.NET Core)
- UnityPipelineClient — Frontend (Angular)
- TestUnityProject — Unity project for VR builds

## Prerequisites

- .NET Core 8.0.410
- Node.js 22.16.0 and npm 10.9.2
- Unity 6000.0.32f1

## Unity Setup

Place the dedicated Unity template file `com.unity.template.vrtourguideapp.tgz` (found in `UnityPipelineServer/UnityPipelineWebApi`) into the Unity templates folder:

`C:/Program Files/Unity/Hub/Editor/[Version]/Editor/Data/Resources/PackageManager/ProjectTemplates`

The name of the file should not be changed.

## Backend Setup

Edit `UnityPipelineServer/UnityPipelineWebApi/appsettings.json` and provide:

- ProjectPath — path to the folder that will contain the Unity project
- TemplatePath — path to the Unity template
  (`C:/Program Files/Unity/Hub/Editor/[Version]/Editor/Data/Resources/PackageManager/ProjectTemplates/com.unity.template.vrtourguideapp.tgz`)
- UnityExePath — path to the Unity executable
  (`C:/Program Files/Unity/Hub/Editor/[Version]/Editor/Unity.exe`)

Ensure development certificates are trusted:

```powershell
dotnet dev-certs https --trust
```

Run the backend (from `UnityPipelineServer/UnityPipelineWebApi`):

```powershell
dotnet run --launch-profile "https"
```

Create base project:
```powershell
curl -X 'POST' 'https://localhost:7271/Build/empty' -H 'accept: */*' -d ''
```

or use SwaggerUI (https://localhost:7271/swagger).


## Frontend Setup

Install Angular CLI:

```powershell
npm install -g @angular/cli@18.2.12
```

Install all required dependencies from package.json:

```powershell
cd UnityPipelineClient
npm install
```

Run the application:

```powershell
ng serve
```
The app should be accessible at http://localhost:4200.

## Developers and project history
1) B.Rachwał    (0.6.2024 - Maintener and initiator)  
2) A. Michalska (06.2024 - 0.2.2025, Unity build pipeline developer)
3) Z. Sulima    (09.2024 - 09.2025), Unity templates developer)

### Materials: 
1) ["Web-based platform for building custom VR Applications in Unity
with modifiable predefined scene elements"](https://aghedupl-my.sharepoint.com/:b:/g/personal/brachwal_agh_edu_pl/EesKzL0Z61RPrWLl-8AtLesBEfiRVOoIeXtoJGF9ZWCL4w?e=bOW8w2), Engineering Project by A.Michalska, January 2025.

2) ["VR Tour Guide Application with Dynamic Scene Configuration in Unity"](https://aghedupl-my.sharepoint.com/:b:/g/personal/brachwal_agh_edu_pl/EZggicEM7wZDhlhnJjenHP0B7XyN9mXnFH7wFufqWsKn5Q?e=1Ro9JQ), Master Thesis
by Z. Sulima, September 2025, See [Video Demo](https://aghedupl-my.sharepoint.com/:v:/g/personal/brachwal_agh_edu_pl/ERvlyDhvKvtOjdiYgnAx1uUBr0bcLf-0KAWBmU2jfbVPfw?e=oLTdGi).

For the project history and detailed release notes, see [release.notes](/RELEASES.md)

# Project License
This project is licensed under the [GPL v3 License](LICENSE).  
![License](https://img.shields.io/badge/license-GPLv3-blue.svg)


