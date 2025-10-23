import {Component, OnInit} from '@angular/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {NgForOf, CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms"; 
import {HttpClient} from "@angular/common/http";
import {GameObjectInfoDto, GameObjectInfoModel} from "../../models/game-object-info-model.model";
import {ComponentDto, ComponentModel} from "../../models/component-model.model";
import {environment} from "../../../environments/environment";
import {firstValueFrom} from "rxjs";

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgForOf,
    CommonModule,
    FormsModule 
  ],
  templateUrl: './dynamic-form.component.html',
  styleUrl: './dynamic-form.component.scss'
})
export class DynamicFormComponent implements OnInit{
  gameObjectForm: FormGroup = this.formBuilder.group({
    gameObjects: this.formBuilder.array([]),
  });
  buildName: string = '';
  uploadedFiles: Map<string, File> = new Map();
  selectedPanoramas: File[] = [];
  panoramaPreviewUrls: string[] = [];
  selectedMode: 'museum' | 'slideshow' | null = null;
  isMuseumBuildInProgress= false;
  isPanoBuildInProgress= false;
  constructor(private formBuilder: FormBuilder, private http: HttpClient) {
  }

  selectMode(mode: 'museum' | 'slideshow'): void {
    this.selectedMode = mode;
    
    if (mode === 'museum' && this.gameObjects.length === 0) {
      this.addGameObject();
    }
  }
  isSlideshow(): boolean {
    return this.selectedMode === 'slideshow';
  }

  isMuseum(): boolean {
    return this.selectedMode === 'museum';
  }
  ngOnInit(): void {
  }
  get gameObjects(): FormArray {
    return this.gameObjectForm.get('gameObjects') as FormArray;
  }
  componentsDto(index: number): FormArray {
    return this.gameObjects.at(index).get('componentsDto') as FormArray;
  }
  addComponent(gameObjectIndex: number): void {
    const componentGroup = this.formBuilder.group({
      type: ['', Validators.required],
      file: ['']
    });
    this.componentsDto(gameObjectIndex).push(componentGroup);
  }
  removeComponent(gameObjectIndex: number, componentIndex: number): void {
    this.componentsDto(gameObjectIndex).removeAt(componentIndex);
    this.uploadedFiles.delete(`${gameObjectIndex}-${componentIndex}`);
  }
  onFileSelect(event: Event, gameObjectIndex: number, componentIndex: number): void {
    const fileInput = event.target as HTMLInputElement;
    const file = fileInput.files?.[0];
    if (file) {
      this.uploadedFiles.set(`${gameObjectIndex}-${componentIndex}`, file);
    }
  }
  addGameObject(): void {
    const gameObjectGroup = this.formBuilder.group({
      name: ["name", [Validators.required]],
        position_x: [0,[Validators.required]],
        position_y: [0,[Validators.required]],
        position_z: [0,[Validators.required]],
        rotation_x: [0,[Validators.required]],
        rotation_y: [0,[Validators.required]],
        rotation_z: [0,[Validators.required]],
        scale_x: [1,[Validators.required]],
        scale_y: [1,[Validators.required]],
        scale_z: [1,[Validators.required]],
        componentsDto: this.formBuilder.array([]),
    });
    this.gameObjects.push(gameObjectGroup);
  }
  removeGameObject(index: number): void {
    this.gameObjects.removeAt(index);
  }

  onPanoramaSelect(event: any): void {
    const files = Array.from(event.target.files) as File[];
    
    files.forEach(file => {
      this.selectedPanoramas.push(file);
      const url = URL.createObjectURL(file);
      this.panoramaPreviewUrls.push(url);
    });
  }

  removePanorama(index: number): void {
    URL.revokeObjectURL(this.panoramaPreviewUrls[index]);
    
    this.selectedPanoramas.splice(index, 1);
    this.panoramaPreviewUrls.splice(index, 1);
  }

  getPanoramaPreview(index: number): string {
    return this.panoramaPreviewUrls[index];
  }

  
  onSubmit() {
    const gameObjects: GameObjectInfoModel[] = [];
    this.isMuseumBuildInProgress = true;

    this.gameObjectForm.value.gameObjects.forEach((gameObject: any, gameObjectIndex: number) => {
      const gameObjectInfo: GameObjectInfoModel = {
        name: gameObject.name as string,
        position: [
          gameObject.position_x as number,
          gameObject.position_y as number,
          gameObject.position_z as number,
        ],
        rotation: [
          gameObject.rotation_x as number,
          gameObject.rotation_y as number,
          gameObject.rotation_z as number,
        ],
        scale: [
          gameObject.scale_x as number,
          gameObject.scale_y as number,
          gameObject.scale_z as number,
        ],
        components: [],
      };

      gameObject.componentsDto.forEach((component: any, componentIndex: number) => {
        const componentModel: ComponentModel = {
          type: component.type as string,
          file: File.prototype,
        };

        const fileKey = `${gameObjectIndex}-${componentIndex}`;
        if (this.uploadedFiles.has(fileKey)) {
          componentModel.file = this.uploadedFiles.get(fileKey) as File;
        }

        gameObjectInfo.components.push(componentModel);
      });

      gameObjects.push(gameObjectInfo);
    });

    console.log(gameObjects);
    this.handleSubmitRequests(gameObjects).then(r => r);
  }

  async startBuild() {
    try {
      const response = await firstValueFrom(
        this.http.post(environment.baseUrl + 'Build/start', {})
      );
      this.buildName = response as string;
      console.log('Build Name:', this.buildName);
      return this.buildName;
    } catch (err) {
      console.error('Error starting build:', err);
      // @ts-ignore
      throw new Error('Failed to start build: ' + (err.message || 'Unknown error'));
    }
  }

  async uploadFile(file: File): Promise<string> {
    try {
      console.log("file upload")
      const formData = new FormData();
      formData.append('file', file);
      const response = await firstValueFrom(
        this.http.post(environment.baseUrl + 'File/' + this.buildName, formData)
      );
      console.log('Uploaded File GUID:', response);
      return response as string;
    } catch (err) {
      console.error('Error uploading file:', err);
      // @ts-ignore
      throw new Error('Failed to upload file: ' + (err.message || 'Unknown error'));
    }
  }

  async handleSubmitRequests(gameObjects: GameObjectInfoModel[]) {
    try {
      // @ts-ignore
      document.getElementById("Build").innerText = "";
      await this.startBuild();
      const gameObjectsData: GameObjectInfoDto[] = [];
      for (const gameObject of gameObjects) {
        const gameObjectDto: GameObjectInfoDto = {
          name: gameObject.name,
          position: gameObject.position,
          rotation: gameObject.rotation,
          scale: gameObject.scale,
          components: []
        }
        for (const component of gameObject.components) {
          const fileGuid = await this.uploadFile(component.file);
          console.log(fileGuid);
          const componentDto: ComponentDto = {
            type: component.type as string,
            guid: fileGuid,
          };
          gameObjectDto.components.push(componentDto);
        }
        gameObjectsData.push(gameObjectDto);
      }
      console.log(gameObjectsData)
      await firstValueFrom(
        this.http.post(environment.baseUrl + 'Build/' + this.buildName, gameObjectsData)
      );
      console.log('GameObjects submitted successfully');
      // @ts-ignore
      document.getElementById("Build").innerText = "Success";
      this.isMuseumBuildInProgress = false;
    } catch (err) {
      console.error('Error handling requests:', err);
      // @ts-ignore
      document.getElementById("Build").innerText = "Failed";
      this.isMuseumBuildInProgress = false;
    }
  }

  async uploadPanoramasOnly() {
    if (this.selectedPanoramas.length === 0) {
      alert('No panoramas selected');
      return;
    }
    this.isPanoBuildInProgress = true;
    try {
      await this.startBuild();
      
      for (let i = 0; i < this.selectedPanoramas.length; i++) {
        const panorama = this.selectedPanoramas[i];
        try {
          await this.uploadFile(panorama);
          console.log(`Panorama ${i + 1}/${this.selectedPanoramas.length} uploaded: ${panorama.name}`);
        } catch (error) {
          console.error(`Failed to upload panorama ${i + 1}:`, error);
          throw error;
        }
      }

      const response = await firstValueFrom(
        this.http.post(environment.baseUrl + 'Build/build-panorama', {}, {
          headers: { 'X-Build-Name': this.buildName }
        })
      );
      
      console.log('Panorama build completed:', response);
      alert('Panorama build completed successfully!');
      this.isPanoBuildInProgress = false;
    } catch (error) {
      console.error('Panorama build failed:', error);
      alert('Panorama build failed: ' + error);
      this.isPanoBuildInProgress = false;
    }
  }

  download(): void {
    // @ts-ignore
    document.getElementById("Download").innerText = "";
    this.downloadBuild().subscribe({
      next: (blob) => {
        // @ts-ignore
        const url = window.URL.createObjectURL(new Blob([blob.body], { type: blob.body.type }));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'build.apk';
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Download failed', error);
        // @ts-ignore
        document.getElementById("Download").innerText = "Download failed";
      }
    });
  }

  downloadBuild(){
    return this.http.get<Blob>(environment.baseUrl + "Build/" + this.buildName, { observe: 'response', responseType: 'blob' as 'json'});
  }
}
