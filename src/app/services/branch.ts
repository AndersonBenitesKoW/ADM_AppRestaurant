import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Branch } from '../models/branch';

@Injectable({
  providedIn: 'root'
})
export class BranchService {
  private branchesSubject = new BehaviorSubject<Branch[]>([]);
  public branches$ = this.branchesSubject.asObservable();

  constructor() { }

  getBranches(): Observable<Branch[]> {
    return this.branches$;
  }

  getBranchById(id: string): Observable<Branch | undefined> {
    return new Observable(observer => {
      const branches = this.branchesSubject.value;
      const branch = branches.find(b => b.id === id);
      observer.next(branch);
      observer.complete();
    });
  }

  createBranch(branch: Branch): Promise<void> {
    return new Promise((resolve) => {
      const currentBranches = this.branchesSubject.value;
      this.branchesSubject.next([...currentBranches, branch]);
      resolve();
    });
  }

  updateBranch(id: string, updates: Partial<Branch>): Promise<void> {
    return new Promise((resolve) => {
      const currentBranches = this.branchesSubject.value;
      const updatedBranches = currentBranches.map(branch =>
        branch.id === id ? { ...branch, ...updates } : branch
      );
      this.branchesSubject.next(updatedBranches);
      resolve();
    });
  }

  deleteBranch(id: string): Promise<void> {
    return new Promise((resolve) => {
      const currentBranches = this.branchesSubject.value;
      const filteredBranches = currentBranches.filter(branch => branch.id !== id);
      this.branchesSubject.next(filteredBranches);
      resolve();
    });
  }
}