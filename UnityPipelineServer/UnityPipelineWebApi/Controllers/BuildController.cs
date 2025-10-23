using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using UnityPipelineWebApi.DTOs;
using UnityPipelineWebApi.Entities;
using UnityPipelineWebApi.Services;
using System.IO;

namespace UnityPipelineWebApi.Controllers;

[Route("api")]
[ApiController]
public class BuildController(FileService fileService, BuildService buildService) : ControllerBase
{
    [HttpPost("/[controller]/start")]
    public async Task<IActionResult> StartBuild()
    {
        Build build = new Build();
        return Ok(build.Guid);
    }
    [HttpPost("/[controller]/{buildName}")]
    public async Task<IActionResult> UploadGameObjectsAndBuild(Guid buildName, [FromBody]List<GameObjectInfoDto> gameObjectInfos)
    {
        try
        {
            var gameObjects = await buildService.ChangeFileGuidsToPaths(gameObjectInfos, buildName.ToString());
            await fileService.SaveGameObjectsToJson(gameObjects, buildName);
            await buildService.BuildAssetBundles(buildName);
            await buildService.BuildProject(buildName);
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    [HttpPost("/[controller]/empty")]
    public async Task<IActionResult> BuildEmptyProject()
    {
        try
        {
            await buildService.BuildEmptyProject();
            return Ok();
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("/[controller]/build-panorama")]
    public async Task<IActionResult> BuildPanoramaProject()
    {
        try
        {
            var buildName = Request.Headers["X-Build-Name"].FirstOrDefault();
            Console.WriteLine($"Build-panorama called with buildName: {buildName}");
            
            if (string.IsNullOrEmpty(buildName))
            {
                Console.WriteLine("ERROR: Build name header missing");
                return BadRequest("Build name header missing");
            }

            var configuration = HttpContext.RequestServices.GetService<IConfiguration>();
            var projectPath = configuration["ProjectPath"];
            var uploadPath = Path.Combine(projectPath, "Assets", "Uploads", buildName);
            
            Console.WriteLine($"Looking for files in Unity project: {uploadPath}");
            
            if (!Directory.Exists(uploadPath))
            {
                Console.WriteLine($"ERROR: Directory does not exist: {uploadPath}");
                return BadRequest($"No files uploaded for build: {buildName}");
            }

            var allFiles = Directory.GetFiles(uploadPath).ToList();
            Console.WriteLine($"Found {allFiles.Count} total files in upload folder");
            foreach (var file in allFiles)
            {
                Console.WriteLine($"File: {file}");
            }

            var panoramaFiles = Directory.GetFiles(uploadPath)
                .Where(f => f.EndsWith(".jpg", StringComparison.OrdinalIgnoreCase) || 
                        f.EndsWith(".png", StringComparison.OrdinalIgnoreCase) ||
                        f.EndsWith(".jpeg", StringComparison.OrdinalIgnoreCase))
                .ToList();

            Console.WriteLine($"Found {panoramaFiles.Count} panorama files");

            if (panoramaFiles.Count == 0)
            {
                Console.WriteLine($"ERROR: No panorama files found in: {uploadPath}");
                return BadRequest($"No panorama files found in: {uploadPath}");
            }

            Console.WriteLine("Starting panorama build...");
            await buildService.BuildPanoramaProject(Guid.Parse(buildName), panoramaFiles);
            
            return Ok(new { 
                BuildName = buildName, 
                Message = "Panorama build completed successfully", 
                FileCount = panoramaFiles.Count,
                Files = panoramaFiles.Select(Path.GetFileName).ToList()
            });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"ERROR in BuildPanoramaProject: {ex.Message}");
            Console.WriteLine($"Stack trace: {ex.StackTrace}");
            return StatusCode(500, $"Build failed: {ex.Message}");
        }
    }
    
    [HttpGet("/[controller]/{buildName}")]
    public async Task<IActionResult> DownloadBuild(Guid buildName)
    {
        try
        {
            var build = await buildService.DownloadBuild(buildName.ToString());
            return File(build, "application/octet-stream", buildName + ".apk");
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}