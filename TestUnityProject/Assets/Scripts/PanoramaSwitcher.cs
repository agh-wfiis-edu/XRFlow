using UnityEngine;
using UnityEngine.UI;
using System.Collections.Generic;

public class PanoramaSwitcher : MonoBehaviour
{
    [Header("UI References")]
    public Button nextButton;
    public Button prevButton;
    
    [Header("Skybox Material")]
    public Material skyboxMaterial;
    
    [Header("Settings")]
    public string panoramaFolder = "360Images";

    private List<Texture2D> panoramas = new List<Texture2D>();
    private int currentId = 0;

    void Start()
    {
        if (nextButton == null)
            nextButton = GameObject.Find("NextButton")?.GetComponent<Button>();
        if (prevButton == null)
            prevButton = GameObject.Find("PrevButton")?.GetComponent<Button>();
            
        if (nextButton != null)
            nextButton.onClick.AddListener(NextPanorama);
        if (prevButton != null)
            prevButton.onClick.AddListener(PreviousPanorama);
            
        LoadPanoramasFromResources();
    }

    void LoadPanoramasFromResources()
    {
        Debug.Log("Loading panoramas from Resources/360Images/");
        
        Texture2D[] textures = Resources.LoadAll<Texture2D>("360Images");
        
        List<Texture2D> loadedTextures = new List<Texture2D>();
        
        foreach (var texture in textures)
        {
            if (texture != null)
            {
                loadedTextures.Add(texture);
                Debug.Log($"Loaded panorama: {texture.name}");
            }
        }
        
        Debug.Log($"Total panoramas loaded: {loadedTextures.Count}");
        
        SetPanoramaTextures(loadedTextures);
        
        if (loadedTextures.Count == 0)
        {
            Debug.LogWarning("No panoramas found in Resources/360Images/");
        }
    }

    public void SetPanoramaTextures(List<Texture2D> textures)
    {
        panoramas = textures;
        if (panoramas.Count > 0)
        {
            ShowPanorama(0);
        }
    }


    public void NextPanorama()
    {
        if (panoramas.Count <= 1) return;
        
        currentId = (currentId + 1) % panoramas.Count;
        ShowPanorama(currentId);
    }

    public void PreviousPanorama()
    {
        if (panoramas.Count <= 1) return;
        
        currentId = currentId > 0 ? currentId - 1 : panoramas.Count - 1;
        ShowPanorama(currentId);
    }

    private void ShowPanorama(int index)
    {
        if (panoramas.Count == 0 || skyboxMaterial == null) return;
        
        currentId = Mathf.Clamp(index, 0, panoramas.Count - 1);
        skyboxMaterial.SetTexture("_MainTex", panoramas[currentId]);
        RenderSettings.skybox = skyboxMaterial;
        DynamicGI.UpdateEnvironment();
        
        Debug.Log($"Showing panorama {currentId + 1}/{panoramas.Count}");
    }

    public int GetCurrentPanoramaIndex()
    {
        return currentId;
    }

    public int GetPanoramaCount()
    {
        return panoramas.Count;
    }
}
