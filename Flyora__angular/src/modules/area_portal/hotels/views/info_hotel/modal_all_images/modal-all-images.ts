import { Component, computed, input, output, signal, Signal, WritableSignal } from '@angular/core';
import { IImage } from '../../../models/IHotel';
import { environment } from '../../../../../../environments/environment.development';

@Component({
  imports: [],
  selector: 'app-modal-all-images',
  styleUrl: './modal-all-images.css',
  templateUrl: './modal-all-images.html',
})
export class ModalAllImages {
  allImages = input<IImage[]>();
  types = input<string[]>([]);
  closeAll = output<void>();
  selected = output<IImage>();

  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;
  activeFilter: WritableSignal<string> = signal<string>('');
  imagesFiltered: Signal<IImage[] | undefined> = computed<IImage[] | undefined>(() => {
    if (this.activeFilter() === '') {
      return this.allImages();
    }
    return this.allImages()!.filter((image: IImage) => image.imageTypeCode === this.activeFilter());
  });

  setFilter(type: string): void {
    this.activeFilter.set(type);
  }
}
