using UnityEngine;
using UnityEngine.XR.Interaction.Toolkit;
using System.Collections;

public class InteractableObject : UnityEngine.XR.Interaction.Toolkit.Interactables.XRGrabInteractable
{
    private Renderer objRenderer;
    private Color originalColor;
    private Vector3 originalPos;
    private Quaternion originalRot;

    public float autoResetDelay = 3f;
    private Coroutine resetCoroutine;

    protected override void Awake()
    {
        base.Awake();

        originalPos = transform.position;
        originalRot = transform.rotation;

        objRenderer = GetComponent<Renderer>();
        if (objRenderer != null && objRenderer.material != null)
        {
            originalColor = objRenderer.material.color;
        }

    }

    protected override void OnHoverEntered(HoverEnterEventArgs args)
    {
        base.OnHoverEntered(args);

        if (objRenderer != null)
        {
            objRenderer.material.color = Color.Lerp(originalColor, Color.white, 0.3f);
        }

    }

    protected override void OnHoverExited(HoverExitEventArgs args)
    {
        base.OnHoverExited(args);

        if (objRenderer != null)
        {
            objRenderer.material.color = originalColor;
        }

    }

    protected override void OnSelectEntered(SelectEnterEventArgs args)
    {
        base.OnSelectEntered(args);

        if (resetCoroutine != null)
        {
            StopCoroutine(resetCoroutine);
            resetCoroutine = null;
        }

    }

    protected override void OnSelectExited(SelectExitEventArgs args)
    {
        base.OnSelectExited(args);
        resetCoroutine = StartCoroutine(AutoResetAfterDelay());

    }
    
    private IEnumerator AutoResetAfterDelay()
    {
        yield return new WaitForSeconds(autoResetDelay);

        if (!isSelected)
        {
            ResetPosition();
        }

        resetCoroutine = null;
    }

    public void ResetPosition()
    {
        if (resetCoroutine != null)
        {
            StopCoroutine(resetCoroutine);
            resetCoroutine = null;
        }

        transform.position = originalPos;
        transform.rotation = originalRot;

        if (objRenderer != null)
        {
            objRenderer.material.color = originalColor;
        }

    }
    
    private void OnDestroy()
    {
        if (resetCoroutine != null)
        {
            StopCoroutine(resetCoroutine);
        }
    }
}