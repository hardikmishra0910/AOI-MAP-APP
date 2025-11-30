import { test, expect } from '@playwright/test';

test.describe('AOI Map Creator E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the application successfully', async ({ page }) => {
    // Check if the main title is visible
    await expect(page.getByText('AOI Creator')).toBeVisible();
    
    // Check if sidebar is present
    await expect(page.getByText('Create Areas of Interest')).toBeVisible();
    
    // Check if drawing tools section exists
    await expect(page.getByText('Drawing Tools')).toBeVisible();
    
    // Check if map layers section exists
    await expect(page.getByText('Map Layers')).toBeVisible();
  });

  test('should render map container', async ({ page }) => {
    // Wait for map to load
    const mapContainer = page.locator('[data-testid="map-container"]');
    await expect(mapContainer).toBeVisible();
    
    // Check if leaflet map is initialized
    const leafletContainer = page.locator('.leaflet-container');
    await expect(leafletContainer).toBeVisible();
    
    // Check if zoom controls are present
    const zoomIn = page.locator('.leaflet-control-zoom-in');
    await expect(zoomIn).toBeVisible();
    
    const zoomOut = page.locator('.leaflet-control-zoom-out');
    await expect(zoomOut).toBeVisible();
  });

  test('should toggle map layers', async ({ page }) => {
    // Find the NRW Orthophotos checkbox
    const orthophotoCheckbox = page.locator('input[type="checkbox"]').first();
    
    // Check initial state (should be checked)
    await expect(orthophotoCheckbox).toBeChecked();
    
    // Toggle off
    await orthophotoCheckbox.click();
    await expect(orthophotoCheckbox).not.toBeChecked();
    
    // Toggle back on
    await orthophotoCheckbox.click();
    await expect(orthophotoCheckbox).toBeChecked();
  });

  test('should activate drawing mode', async ({ page }) => {
    // Click on Point drawing tool
    const pointButton = page.getByRole('button', { name: /point/i });
    await pointButton.click();
    
    // Check if drawing mode is activated (button should have active styling)
    await expect(page.getByText('Click on map to draw point')).toBeVisible();
    
    // Click again to deactivate
    await pointButton.click();
    await expect(page.getByText('Click on map to draw point')).not.toBeVisible();
  });

  test('should interact with zoom controls', async ({ page }) => {
    // Wait for map to be ready
    await page.waitForSelector('.leaflet-container');
    
    // Click zoom in button
    const zoomInButton = page.locator('.leaflet-control-zoom-in');
    await zoomInButton.click();
    
    // Wait a bit for zoom animation
    await page.waitForTimeout(500);
    
    // Click zoom out button
    const zoomOutButton = page.locator('.leaflet-control-zoom-out');
    await zoomOutButton.click();
    
    // Verify controls are still visible
    await expect(zoomInButton).toBeVisible();
    await expect(zoomOutButton).toBeVisible();
  });

  test('should display search bar', async ({ page }) => {
    // Check if search input is visible
    const searchInput = page.locator('input[placeholder*="Search location"]');
    await expect(searchInput).toBeVisible();
    
    // Type in search box
    await searchInput.fill('Düsseldorf');
    await expect(searchInput).toHaveValue('Düsseldorf');
  });

  test('should show drawings list section', async ({ page }) => {
    // Check if drawings section exists
    await expect(page.getByText(/My Drawings/)).toBeVisible();
    
    // Initially should show no drawings message
    await expect(page.getByText(/No drawings yet/)).toBeVisible();
  });
});
